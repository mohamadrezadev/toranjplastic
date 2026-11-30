import { HStack } from "@astryxdesign/core/HStack";
import { Button, Input } from "@/components/ui";

export function PublicSearchBar({
  action,
  defaultValue,
  placeholder = "جست‌وجو…",
  label = "جست‌وجو",
}: {
  action: string;
  defaultValue?: string;
  placeholder?: string;
  label?: string;
}) {
  return (
    <form action={action} method="get" role="search" aria-label={label} style={{ marginBlockEnd: "1.25rem" }}>
      <HStack gap={2} vAlign="end" wrap="wrap">
        <div style={{ flex: "1 1 16rem", minWidth: 0 }}>
          <Input
            label={label}
            name="q"
            type="search"
            defaultValue={defaultValue ?? ""}
            placeholder={placeholder}
            maxLength={80}
          />
        </div>
        <Button type="submit" variant="primary">جست‌وجو</Button>
        {defaultValue ? <Button href={action} variant="ghost">پاک‌کردن</Button> : null}
      </HStack>
    </form>
  );
}
