import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import type { ReactNode } from "react";
import { AuthShowcase, type AuthMode } from "./AuthShowcase";
import styles from "./Auth.module.css";

/*
 * Authentication presentation (OpenSpec change redesign-auth-hybrid-and-dashboard-ux).
 * The form panel sits first in RTL (inline-start, 0.9fr on desktop) and the
 * Hybrid #4 brand showcase sits second (inline-end, 1.1fr on desktop); mobile
 * reverses visual order into a compact ~156px brand header above the form.
 */
export function AuthFrame({ children, mode = "login" }: { children: ReactNode; mode?: AuthMode }) {
  return (
    <main className={styles.main}>
      <Card padding={0} elevation="med" className={styles.layout}>
        {children}
        <AuthShowcase mode={mode} />
      </Card>
    </main>
  );
}

export function AuthPanel({
  id,
  eyebrow,
  title,
  intro,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <VStack as="section" aria-labelledby={id} gap={4} className={styles.panel}>
      <Text as="span" type="supporting" weight="bold" className={styles.formEyebrow}>
        {eyebrow}
      </Text>
      <VStack gap={1.5} hAlign="start">
        <Heading level={1} id={id} color="inherit" className={styles.title}>
          {title}
        </Heading>
        <Text as="p" color="secondary" className={styles.intro}>
          {intro}
        </Text>
      </VStack>
      {children}
    </VStack>
  );
}

/** A whole-page status (authorization failure, panel unavailable): one level-one heading, a sentence and optional actions. */
export function AuthStatus({
  title,
  children,
  actions,
}: {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <main className={styles.main}>
      <Card elevation="med" className={styles.statusCard}>
        <VStack as="section" gap={4} hAlign="start" aria-labelledby="auth-status-title">
          <Heading level={1} id="auth-status-title" color="inherit" className={styles.title}>
            {title}
          </Heading>
          <Text as="p" color="secondary">
            {children}
          </Text>
          {actions}
        </VStack>
      </Card>
    </main>
  );
}
