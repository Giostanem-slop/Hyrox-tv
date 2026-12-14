var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Transform } from 'class-transformer';
import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);
export class StudentDto {
    firstName;
    lastName;
    nickname;
    defaultPresent;
}
__decorate([
    Transform(trim),
    IsString(),
    IsNotEmpty(),
    MaxLength(30),
    __metadata("design:type", String)
], StudentDto.prototype, "firstName", void 0);
__decorate([
    Transform(trim),
    IsOptional(),
    IsString(),
    MaxLength(40),
    __metadata("design:type", String)
], StudentDto.prototype, "lastName", void 0);
__decorate([
    Transform(trim),
    IsOptional(),
    IsString(),
    MaxLength(14),
    __metadata("design:type", String)
], StudentDto.prototype, "nickname", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], StudentDto.prototype, "defaultPresent", void 0);
//# sourceMappingURL=student.dto.js.map