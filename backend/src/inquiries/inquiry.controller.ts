import { Body, Controller, Get, Header, Optional, Param, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { AuthGuard, CsrfGuard } from '../identity/auth.guard.js';
import type { AuthenticatedRequest } from '../identity/identity.types.js';
import { AddCustomerInquiryMessageDto, CreateContactInquiryDto, CreateInjectionInquiryDto, CreateMaterialInquiryDto, CreateProductInquiryDto, InquiryIdParamDto, InquiryListQueryDto } from './dto/inquiry.dto.js';
import { InquiryAttachmentService } from './inquiry-attachment.service.js';
import { InquiryService } from './inquiry.service.js';

@Controller('inquiries')
@UseGuards(AuthGuard)
export class InquiryController {
  constructor(
    private readonly inquiries: InquiryService,
    @Optional() private readonly attachments?: InquiryAttachmentService,
  ) {}
  private ownerId(request: AuthenticatedRequest) { return request.auth!.account.id; }

  @Get()
  @Header('Cache-Control', 'no-store')
  list(@Query() query: InquiryListQueryDto, @Req() request: AuthenticatedRequest) {
    return this.inquiries.list(this.ownerId(request), query);
  }

  @Get('summary')
  @Header('Cache-Control', 'no-store')
  summary(@Req() request: AuthenticatedRequest) {
    return this.inquiries.summary(this.ownerId(request));
  }

  @Get(':id')
  get(@Param() { id }: InquiryIdParamDto, @Req() request: AuthenticatedRequest) {
    return this.inquiries.get(this.ownerId(request), id);
  }

  @Post(':id/messages') @UseGuards(CsrfGuard)
  message(@Param() { id }: InquiryIdParamDto, @Body() dto: AddCustomerInquiryMessageDto, @Req() request: AuthenticatedRequest) {
    return this.inquiries.addMessage(this.ownerId(request), id, dto.text);
  }

  @Post(':id/attachments') @UseGuards(CsrfGuard)
  uploadAttachment(@Param() { id }: InquiryIdParamDto, @Req() request: AuthenticatedRequest) {
    if (!this.attachments) throw new Error('InquiryAttachmentService unavailable');
    return this.attachments.uploadForOwner(this.ownerId(request), id, request);
  }

  @Get(':id/attachments/:attachmentId')
  async downloadAttachment(
    @Param('id') id: string,
    @Param('attachmentId') attachmentId: string,
    @Req() request: AuthenticatedRequest,
    @Res() response: Response,
  ) {
    if (!this.attachments) throw new Error('InquiryAttachmentService unavailable');
    const file = await this.attachments.openForOwner(this.ownerId(request), id, attachmentId);
    response.setHeader('Content-Type', file.mimeType);
    response.setHeader('Content-Length', String(file.sizeBytes));
    response.setHeader('Cache-Control', 'private, no-store');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(file.originalName)}`);
    file.stream.pipe(response);
  }

  @Post('product') @UseGuards(CsrfGuard)
  product(@Body() dto: CreateProductInquiryDto, @Req() request: AuthenticatedRequest) { return this.inquiries.createProduct(this.ownerId(request), dto, request.ip || 'unknown'); }

  @Post('injection-service') @UseGuards(CsrfGuard)
  injection(@Body() dto: CreateInjectionInquiryDto, @Req() request: AuthenticatedRequest) { return this.inquiries.createInjection(this.ownerId(request), dto, request.ip || 'unknown'); }

  @Post('material') @UseGuards(CsrfGuard)
  material(@Body() dto: CreateMaterialInquiryDto, @Req() request: AuthenticatedRequest) { return this.inquiries.createMaterial(this.ownerId(request), dto, request.ip || 'unknown'); }

  @Post('contact') @UseGuards(CsrfGuard)
  contact(@Body() dto: CreateContactInquiryDto, @Req() request: AuthenticatedRequest) { return this.inquiries.createContact(this.ownerId(request), dto, request.ip || 'unknown'); }
}
