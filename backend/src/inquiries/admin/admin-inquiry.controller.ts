import { Body, Controller, Get, Optional, Param, Patch, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { CapabilityGuard, CsrfGuard } from '../../identity/auth.guard.js';
import { CAPABILITIES, RequireCapability } from '../../identity/capabilities.js';
import type { AuthenticatedRequest } from '../../identity/identity.types.js';
import { InquiryIdParamDto } from '../dto/inquiry.dto.js';
import { InquiryAttachmentService } from '../inquiry-attachment.service.js';
import { AddAdminInquiryMessageDto, AddInquiryNoteDto, AdminInquiryListQueryDto, UpdateInquiryAssignmentDto, UpdateInquiryStatusDto } from './admin-inquiry.dto.js';
import { AdminInquiryService } from './admin-inquiry.service.js';

@Controller('admin/inquiries')
@RequireCapability(CAPABILITIES.INQUIRY_OPERATIONS)
@UseGuards(CapabilityGuard)
export class AdminInquiryController {
  constructor(
    private readonly inquiries: AdminInquiryService,
    @Optional() private readonly attachments?: InquiryAttachmentService,
  ) {}
  private actorId(request: AuthenticatedRequest) { return request.auth!.account.id; }

  @Get()
  list(@Query() query: AdminInquiryListQueryDto) { return this.inquiries.list(query); }

  @Get('summary')
  summary() { return this.inquiries.summary(); }

  @Get('assignees')
  assignees() { return this.inquiries.assignees(); }

  @Get(':id')
  get(@Param() { id }: InquiryIdParamDto) { return this.inquiries.get(id); }

  @Patch(':id/assignment') @UseGuards(CsrfGuard)
  assign(@Param() { id }: InquiryIdParamDto, @Body() dto: UpdateInquiryAssignmentDto, @Req() request: AuthenticatedRequest) {
    return this.inquiries.assign(id, dto.assignedAdminId ?? null, dto.expectedVersion, this.actorId(request));
  }

  @Post(':id/status') @UseGuards(CsrfGuard)
  status(@Param() { id }: InquiryIdParamDto, @Body() dto: UpdateInquiryStatusDto, @Req() request: AuthenticatedRequest) {
    return this.inquiries.transition(id, dto.toStatus, dto.expectedVersion, this.actorId(request));
  }

  @Post(':id/notes') @UseGuards(CsrfGuard)
  note(@Param() { id }: InquiryIdParamDto, @Body() dto: AddInquiryNoteDto, @Req() request: AuthenticatedRequest) {
    return this.inquiries.addNote(id, dto.text, this.actorId(request));
  }

  @Post(':id/messages') @UseGuards(CsrfGuard)
  message(@Param() { id }: InquiryIdParamDto, @Body() dto: AddAdminInquiryMessageDto, @Req() request: AuthenticatedRequest) {
    return this.inquiries.addMessage(id, dto.text, this.actorId(request), dto.requestMoreInfo, dto.expectedVersion);
  }

  @Get(':id/attachments/:attachmentId')
  async downloadAttachment(
    @Param('id') id: string,
    @Param('attachmentId') attachmentId: string,
    @Res() response: Response,
  ) {
    if (!this.attachments) throw new Error('InquiryAttachmentService unavailable');
    const file = await this.attachments.openForAdmin(id, attachmentId);
    response.setHeader('Content-Type', file.mimeType);
    response.setHeader('Content-Length', String(file.sizeBytes));
    response.setHeader('Cache-Control', 'private, no-store');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(file.originalName)}`);
    file.stream.pipe(response);
  }
}
