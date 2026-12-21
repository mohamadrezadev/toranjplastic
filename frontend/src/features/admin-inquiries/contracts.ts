import { inquiryStatuses, inquiryTypes, type AdminAccountSummary, type AdminInquiry, type AdminInquiryListItem, type AdminInquiryPage, type AdminInquirySummary, type InquiryStatus, type InquiryType } from "./types";

export const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isString = (value: unknown): value is string => typeof value === "string";
const isNullableString = (value: unknown) => value === null || isString(value);
const isAccount = (value: unknown): value is AdminAccountSummary => isRecord(value) && isString(value.id) && isString(value.displayName) && isString(value.mobile);
const isType = (value: unknown): value is InquiryType => inquiryTypes.includes(value as InquiryType);
const isStatus = (value: unknown): value is InquiryStatus => inquiryStatuses.includes(value as InquiryStatus);
const isMessage = (value: unknown) => isRecord(value) && isString(value.id) && (value.senderType === "CUSTOMER" || value.senderType === "STAFF") && isString(value.authorDisplayName) && isString(value.text) && isString(value.createdAt);

export function isAdminInquiryListItem(value: unknown): value is AdminInquiryListItem {
  return isRecord(value) && isString(value.id) && (value.trackingCode === undefined || isNullableString(value.trackingCode)) && (value.categoryId === undefined || isNullableString(value.categoryId)) && (value.categoryName === undefined || isNullableString(value.categoryName)) && isType(value.type) && isStatus(value.status) && typeof value.version === "number" && isNullableString(value.catalogItemName) && isString(value.createdAt) && isString(value.updatedAt) && isAccount(value.ownerSummary) && isRecord(value.ownerSummary) && isNullableString(value.ownerSummary.companyName) && (value.assigneeSummary === null || isAccount(value.assigneeSummary));
}

export function isAdminInquiryPage(value: unknown): value is AdminInquiryPage {
  return isRecord(value) && Array.isArray(value.items) && value.items.every(isAdminInquiryListItem) && [value.page, value.pageSize, value.total, value.pageCount].every((item) => typeof item === "number");
}

const isNonNegativeCount = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && Number.isInteger(value) && value >= 0;

export function isAdminInquirySummary(value: unknown): value is AdminInquirySummary {
  return isRecord(value) && [value.total, value.unassigned, value.submitted, value.underReview].every(isNonNegativeCount);
}

export function isAssignees(value: unknown): value is AdminAccountSummary[] { return Array.isArray(value) && value.every(isAccount); }

export function isAdminInquiry(value: unknown): value is AdminInquiry {
  if (!isAdminInquiryListItem(value) || !isRecord(value)) return false;
  const nullable = ["description", "approximateQuantity", "quantityUnit", "deliveryCity", "requestedTiming", "partDescription", "moldStatus", "materialName", "color", "polymerName", "grade", "brand", "application", "specifications"];
  return nullable.every((key) => isNullableString(value[key])) && Array.isArray(value.allowedTransitions) && value.allowedTransitions.every(isStatus) && Array.isArray(value.statusHistory) && Array.isArray(value.assignmentHistory) && Array.isArray(value.internalNotes) && Array.isArray(value.messages) && value.messages.every(isMessage);
}
