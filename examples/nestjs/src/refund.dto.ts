import { Type } from 'class-transformer';
import { ArrayMinSize, IsInt, IsOptional, IsPositive, IsString, ValidateNested } from 'class-validator';

export class RefundLine {
  @IsString() sku!: string;
  @IsInt() @IsPositive() cents!: number;
}

export class Refund {
  @IsString() customer!: string;
  @ValidateNested({ each: true }) @Type(() => RefundLine) @ArrayMinSize(1) lines!: RefundLine[];
  @IsOptional() @IsString() reason?: string;

  get cents() {
    return this.lines.reduce((total, line) => total + line.cents, 0);
  }
}
