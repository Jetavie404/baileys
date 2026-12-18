import { Boom } from '@hapi/boom';
import { getBinaryNodeChild, S_WHATSAPP_NET } from '../WABinary/index.js';

const wMexQuery = (variables, queryId, query, generateMessageTag) => {
    return query({
        tag: 'iq',
        attrs: {
            id: generateMessageTag(),
            type: 'get',
            to: S_WHATSAPP_NET,
            xmlns: 'w:mex'
        },
        content: [{
            tag: 'query',
            attrs: { query_id: queryId },
            content: Buffer.from(JSON.stringify({ variables }), 'utf-8')
        }]
    });
};

const decodeWMexJSON = (content) => {
    if (content == null) return null;
    const raw = Buffer.isBuffer(content)
        ? content.toString('utf8')
        : typeof content === 'string'
            ? content
            : Buffer.from(content).toString('utf8');

    // WhatsApp responses may include a BOM or anti-JSON-hijacking prefix.
    const normalized = raw.replace(/^\uFEFF/, '').trim().replace(/^(?:for\s*\(;;\);|while\s*\(1\);)\s*/, '');
    const candidates = [normalized];

    // Some web responses wrap JSON in transport/debug bytes. Only parse a
    // bounded JSON object/array candidate; never guess fields from binary data.
    const firstObject = normalized.indexOf('{');
    const firstArray = normalized.indexOf('[');
    const starts = [firstObject, firstArray].filter(index => index >= 0);
    if (starts.length) {
        const start = Math.min(...starts);
        const end = Math.max(normalized.lastIndexOf('}'), normalized.lastIndexOf(']'));
        if (end > start) candidates.push(normalized.slice(start, end + 1));
    }

    for (const candidate of candidates) {
        try {
            const parsed = JSON.parse(candidate);
            if (parsed && typeof parsed === 'object') return parsed;
        } catch {}
    }
    return null;
};

export const executeWMexQuery = async (variables, queryId, dataPath, query, generateMessageTag) => {
    const result = await wMexQuery(variables, queryId, query, generateMessageTag);
    const child = getBinaryNodeChild(result, 'result');
    const data = decodeWMexJSON(child?.content);

    if (data) {
        if (Array.isArray(data.errors) && data.errors.length > 0) {
            const errorMessages = data.errors.map(err => err.message || 'Unknown error').join(', ');
            const firstError = data.errors[0];
            const errorCode = firstError.extensions?.error_code || 400;
            throw new Boom(`GraphQL server error: ${errorMessages}`, { statusCode: errorCode, data: firstError });
        }

        const response = dataPath ? data?.data?.[dataPath] : data?.data;
        if (typeof response !== 'undefined') return response;

        // Some server revisions return the selected payload without the
        // standard { data: { path: ... } } envelope.
        if (dataPath && typeof data[dataPath] !== 'undefined') return data[dataPath];
        if (dataPath && data.result && typeof data.result === 'object') return data.result;
        if (!dataPath) return data;
    }

    const raw = child?.content == null
        ? '[missing result node/content]'
        : Buffer.isBuffer(child.content)
            ? child.content.toString('utf8')
            : String(child.content);
    const preview = raw.replace(/[\u0000-\u001f\u007f-\u009f]+/g, ' ').replace(/\s+/g, ' ').slice(0, 240);
    const action = (dataPath || '').startsWith('xwa2_')
        ? dataPath.substring(5).replace(/_/g, ' ')
        : dataPath?.replace(/_/g, ' ');
    throw new Boom(`Failed to read WhatsApp w:mex ${action || 'response'}: response is not valid JSON or has an unexpected structure. Preview: ${preview}`, {
        statusCode: 502,
        data: { queryId, dataPath, argoBuffer: Buffer.isBuffer(child?.content) ? child.content : undefined, response: result }
    });
};
//# sourceMappingURL=mex.js.map
