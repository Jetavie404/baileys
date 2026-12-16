import $protobuf from 'protobufjs/minimal.js';
import { proto } from './index.js';

const Reader = $protobuf.Reader;
const MemberLabel = proto.MemberLabel;

if (!MemberLabel.__keiraAdminBadgePatched) {
    const encode = MemberLabel.encode;
    const fromObject = MemberLabel.fromObject;
    const toObject = MemberLabel.toObject;

    MemberLabel.prototype.showAdminBadge = null;

    MemberLabel.encode = function encodeMemberLabel(message, writer) {
        const output = encode.call(this, message, writer);
        if (message.showAdminBadge != null && Object.prototype.hasOwnProperty.call(message, 'showAdminBadge')) {
            output.uint32(24).bool(message.showAdminBadge);
        }
        return output;
    };

    // Decode the original Reader in place. This is important because MemberLabel
    // is nested inside other protobuf messages and the parent Reader must advance.
    MemberLabel.decode = function decodeMemberLabel(reader, length, endGroup) {
        const input = reader instanceof Reader ? reader : Reader.create(reader);
        const end = length === undefined ? input.len : input.pos + length;
        const output = new MemberLabel();

        while (input.pos < end) {
            const tag = input.uint32();
            if (tag === endGroup) break;

            switch (tag >>> 3) {
                case 1:
                    output.label = input.string();
                    break;
                case 2:
                    output.labelTimestamp = input.int64();
                    break;
                case 3:
                    output.showAdminBadge = input.bool();
                    break;
                default:
                    input.skipType(tag & 7);
                    break;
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
