import { Controller, Post, Body, HttpCode } from '@nestjs/common';
import { PromptService } from './prompt.service';
import { IsArray, IsIn, IsOptional, IsString, MinLength } from 'class-validator';

const PROMPT_TYPES = ['text', 'image', 'video'] as const;
type PromptType = (typeof PROMPT_TYPES)[number];

class OptimizeDto {
  @IsString()
  @MinLength(10)
  prompt: string;

  @IsOptional()
  @IsIn(PROMPT_TYPES)
  type?: PromptType;

  @IsOptional()
  @IsString()
  useCase?: string;

  @IsOptional()
  @IsString()
  targetModel?: string;

  @IsOptional()
  @IsString()
  objective?: string;

  @IsOptional()
  @IsString()
  audience?: string;

  @IsOptional()
  @IsString()
  constraints?: string;

  @IsOptional()
  @IsString()
  outputFormat?: string;

  @IsOptional()
  @IsString()
  tone?: string;

  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  focusAreas?: string[];
}

@Controller('prompt')
export class PromptController {
  constructor(private readonly promptService: PromptService) {}

  @Post('optimize')
  @HttpCode(200)
  async optimize(@Body() body: OptimizeDto): Promise<any> {
    return this.promptService.optimize(body.prompt, body.type ?? 'text', {
      useCase: body.useCase,
      targetModel: body.targetModel,
      objective: body.objective,
      audience: body.audience,
      constraints: body.constraints,
      outputFormat: body.outputFormat,
      tone: body.tone,
      language: body.language,
      focusAreas: body.focusAreas,
    });
  }
}
