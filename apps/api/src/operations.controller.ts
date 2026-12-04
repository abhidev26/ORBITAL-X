import { Body, Controller, Get, Post } from '@nestjs/common';
import { IsIn, IsString, MaxLength, MinLength } from 'class-validator';
class CreateIncidentDto { @IsString() @MinLength(4) @MaxLength(140) title!:string; @IsIn(['low','medium','high','critical']) severity!:string; @IsString() @MaxLength(2000) description!:string; }
@Controller()
export class OperationsController {
 @Get('dashboard') dashboard(){return {summary:{employees:524,activeProjects:28,openIncidents:7,infrastructureHealth:98.6},note:'Demo metrics only. Connect a database and telemetry sources for live values.'};}
 @Get('employees') employees(){return {items:[],total:0,note:'Employee persistence is a planned next milestone.'};}
 @Get('projects') projects(){return {items:[],total:0,note:'Project persistence is a planned next milestone.'};}
 @Get('incidents') incidents(){return {items:[],total:0,note:'Incident persistence is a planned next milestone.'};}
 @Post('incidents') createIncident(@Body() dto:CreateIncidentDto){return {accepted:true,incident:{...dto,id:`INC-${Date.now()}`,status:'open',createdAt:new Date().toISOString()},note:'Starter endpoint: connect persistence before production use.'};}
}
