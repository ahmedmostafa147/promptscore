import { Controller, Post, Body, HttpCode } from '@nestjs/common';
import { PromptService } from './prompt.service';
import { IsIn, IsOptional, IsString, MinLength } from 'class-validator';

const PROMPT_TYPES = ['text', 'image', 'video'] as const;
type PromptType = (typeof PROMPT_TYPES)[number];

class OptimizeDto {
  @IsString()
  @MinLength(10)
  prompt: string;

  @IsOptional()
  @IsIn(PROMPT_TYPES)
  type?: PromptType;
}

@Controller('prompt')
export class PromptController {
  constructor(private readonly promptService: PromptService) {}

  @Post('optimize')
  @HttpCode(200)
  async optimize(@Body() body: OptimizeDto) {
    return this.promptService.optimize(body.prompt, body.type ?? 'text');
  }
}
