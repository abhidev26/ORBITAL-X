import { Body, Controller, Post } from '@nestjs/common';
import { IsIn, IsString, MaxLength, MinLength } from 'class-validator';
import { AiService } from './ai.service';
class ChatDto { @IsIn(['openai','gemini']) provider!:string; @IsString() @MinLength(1) @MaxLength(8000) message!:string; }
@Controller('ai')
export class AiController {constructor(private readonly ai:AiService){} @Post('chat') chat(@Body() dto:ChatDto){return this.ai.chat(dto.provider,dto.message);} }
