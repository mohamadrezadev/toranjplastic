"use client";

import { Link, type LinkProps } from "@astryxdesign/core/Link";
import {
  trackPhoneClickEvent,
  type PhoneClickChannel,
  type PhoneClickPlacement,
} from "@/lib/analytics";

export interface TrackedTelLinkProps extends Omit<LinkProps, "onClick"> {
  placement: PhoneClickPlacement;
  channel: PhoneClickChannel;
}

/** Client Link wrapper that emits a PII-free Umami event on phone clicks. */
export function TrackedTelLink({
  placement,
  channel,
  ...props
}: TrackedTelLinkProps) {
  return (
    <Link
      {...props}
      onClick={() => trackPhoneClickEvent({ placement, channel })}
    />
  );
}
