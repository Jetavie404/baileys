import $protobuf from 'protobufjs/minimal.js';
import { proto } from './index.js';

const Reader = $protobuf.Reader;
const MemberLabel = proto.MemberLabel;

if (!MemberLabel.__keiraAdminBadgePatched) {
    const encode = MemberLabel.encode;
    const decode = MemberLabel.decode;
    const fromObject = MemberLabel.fromObject;
    const toObject = MemberLabel.toObject;

    MemberLabel.encode = function encodeMemberLabel(message, writer) {
        const output = encode.call(this, message, writer);
        if (message.showAdminBadge != null && Object.prototype.hasOwnProperty.call(message, 'showAdminBadge')) {
            output.uint32(24).bool(message.showAdminBadge);
        }
        return output;
    };

    MemberLabel.decode = function decodeMemberLabel(reader, length, endGroup) {
        const input = reader instanceof Reader
            ? Reader.create(reader.buf.subarray(reader.pos, length === undefined ? reader.len : reader.pos + length))
            : Reader.create(reader);
        const output = decode.call(this, input, undefined, endGroup);
        const fields = Reader.create(input.buf);
        while (fields.pos < fields.len) {
            const tag = fields.uint32();
            if ((tag >>> 3) === 3 && (tag & 7) === 0) {
                output.showAdminBadge = fields.bool();
            } else {
                fields.skipType(tag & 7);
            }
        }
        return output;
    };

    MemberLabel.fromObject = function fromMemberLabelObject(value) {
        const output = fromObject.call(this, value);
        if (value.showAdminBadge != null) output.showAdminBadge = Boolean(value.showAdminBadge);
        return output;
    };

    MemberLabel.toObject = function toMemberLabelObject(message, options) {
        const output = toObject.call(this, message, options);
        if (message.showAdminBadge != null && Object.prototype.hasOwnProperty.call(message, 'showAdminBadge')) {
            output.showAdminBadge = message.showAdminBadge;
            if (options?.oneofs) output._showAdminBadge = 'showAdminBadge';
        }
        return output;
    };

    Object.defineProperty(MemberLabel, '__keiraAdminBadgePatched', { value: true });
}
