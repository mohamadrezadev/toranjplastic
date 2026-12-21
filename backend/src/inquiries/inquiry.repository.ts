import type { InquiryStatus, InquiryType, MaterialRequestKind } from '../generated/prisma/enums.js';
import type {
  AdminAccountSummary,
  AdminInquiry,
  AdminInquiryListQuery,
  AdminInquiryPage,
  AdminInquirySummary,
  AdminMutationResult,
  CustomerInquiry,
  CustomerInquiryDetail,
  CustomerInquirySummary,
  CustomerMessageMutationResult,
  InquiryCreateInput,
  InquiryListQuery,
  InquiryPage,
} from './inquiry.types.js';

export const INQUIRY_REPOSITORY = Symbol('INQUIRY_REPOSITORY');

export interface DuplicateInquiryCriteria {
  type: InquiryType;
  since: Date;
  productId?: string | null;
  injectionServiceId?: string | null;
  materialId?: string | null;
  partDescription?: string | null;
  polymerName?: string | null;
  materialRequestKind?: MaterialRequestKind | null;
  description?: string | null;
  approximateQuantity?: string | null;
}

export interface InquiryRepository {
  findPublishedProduct(id: string): Promise<{ id: string; name: string; categoryId: string | null } | null>;
  findPublishedService(id: string): Promise<{ id: string; name: string } | null>;
  findPublishedMaterial(id: string): Promise<{ id: string; name: string } | null>;
  findByIdempotencyKey(ownerId: string, idempotencyKey: string): Promise<CustomerInquiry | null>;
  findRecentDuplicate(ownerId: string, criteria: DuplicateInquiryCriteria): Promise<{ id: string; trackingCode: string | null } | null>;
  recordSuspiciousEvent(action: string, ownerId: string, metadata: Record<string, unknown>): Promise<void>;
  create(ownerId: string, input: InquiryCreateInput): Promise<CustomerInquiry>;
  list(ownerId: string, query: InquiryListQuery): Promise<InquiryPage>;
  summary(ownerId: string): Promise<CustomerInquirySummary>;
  getOwned(ownerId: string, id: string): Promise<CustomerInquiryDetail | null>;
  customerAddMessage(ownerId: string, id: string, text: string, actorId: string): Promise<CustomerMessageMutationResult>;
  adminList(query: AdminInquiryListQuery): Promise<AdminInquiryPage>;
  adminSummary(): Promise<AdminInquirySummary>;
  adminAssignees(): Promise<AdminAccountSummary[]>;
  getAdmin(id: string): Promise<AdminInquiry | null>;
  adminTransitionStatus(id: string, expectedVersion: number, toStatus: InquiryStatus, actorId: string): Promise<AdminMutationResult>;
  adminAssign(id: string, expectedVersion: number, assignedAdminId: string | null, actorId: string): Promise<AdminMutationResult>;
  adminAddNote(id: string, text: string, actorId: string): Promise<AdminMutationResult>;
  adminAddMessage(id: string, text: string, actorId: string, requestMoreInfo: boolean, expectedVersion?: number): Promise<AdminMutationResult>;
}
