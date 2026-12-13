import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Alert, Avatar, AvatarGroup, Badge, Blockquote, Button, Card, Checkbox, Divider, DropdownMenu, Fieldset, Grid, Heading, Link,
  PasswordField, PinInput, Sparkline, SplitButton, Stack, Stat, Tabs, Text, TextField, toast,
} from '@chenho1998/ui';

const meta = {
  title: 'Templates/Authentication',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  tags: ['!autodocs', 'dev', 'v04'],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const AuthenticationFlow: Story = {
  name: 'Authentication',
  render: function Render() {
    const [tab, setTab] = React.useState('signin');
    const [otp, setOtp] = React.useState('');

    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(380px, 100%), 1fr))',
          background: 'var(--ui-color-bg)',
        }}
      >
        {/* Left Editorial / Telemetry Panel */}
        <div
          style={{
            padding: '48px 40px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            background: 'var(--ui-color-surface-subtle)',
            borderInlineEnd: '1px solid var(--ui-color-border)',
          }}
        >
          <Stack gap={6} style={{ maxWidth: 460, width: '100%', margin: '0 auto' }}>
            <Stack gap={4}>
              <Stack direction="row" gap={2} align="center">
                <Badge tone="accent" variant="solid">Acme Cloud</Badge>
                <Badge tone="success" variant="subtle">SOC2 Type II</Badge>
              </Stack>
              <Heading level={1} size="3xl">
                Ship accessible product interfaces in half the time.
              </Heading>
              <Text tone="secondary">
                Built on OKLCH colour science, Radix keyboard primitives, and sub-16 KB core CSS layers.
              </Text>
            </Stack>

            <Card variant="outline">
              <Stack direction="row" justify="between" align="center" gap={3}>
                <Stat label="Global edge latency (p95)" value="18.4 ms" change={-24.5} invertTrend changeLabel="faster this week" />
                <Sparkline data={[34, 31, 29, 28, 25, 22, 20, 18]} tone="success" width={116} height={42} label="Latency improved 24.5%" />
              </Stack>
            </Card>

            <Blockquote author="VP of Design Systems, Meridian">
              Switching our workspace apps to @chenho1998/ui cut bundle weight by 60% and eliminated every WCAG contrast regression in CI.
            </Blockquote>

            <Stack direction="row" gap={3} align="center">
              <AvatarGroup aria-label="Active engineering leads" size="sm" max={4}>
                <Avatar name="Aisha Rahman" status="online" />
                <Avatar name="Daniel Lim" status="online" />
                <Avatar name="Wei Ling Tan" status="away" />
                <Avatar name="Marcus Wong" />
                <Avatar name="Priya Nair" />
              </AvatarGroup>
              <Text size="sm" tone="secondary">Trusted by 2,400+ product teams</Text>
            </Stack>
          </Stack>
        </div>

        {/* Right Form Panel */}
        <div
          style={{
            padding: '48px 32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Card style={{ width: '100%', maxWidth: 440 }}>
            <Tabs value={tab} onValueChange={setTab}>
              <Tabs.List aria-label="Authentication mode" fullWidth>
                <Tabs.Trigger value="signin">Sign in</Tabs.Trigger>
                <Tabs.Trigger value="signup">Create account</Tabs.Trigger>
                <Tabs.Trigger value="otp" badge="2FA">Verify</Tabs.Trigger>
              </Tabs.List>

              <Tabs.Content value="signin">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setTab('otp');
                    toast.info('Verification code sent to your authenticator');
                  }}
                >
                  <Stack gap={4}>
                    <Stack gap={1}>
                      <Heading level={2} size="xl">Welcome back</Heading>
                      <Text size="sm" tone="secondary">Sign in with SSO or your workspace credentials.</Text>
                    </Stack>

                    <SplitButton
                      fullWidth
                      variant="outline"
                      tone="neutral"
                      onClick={() => toast.success('Redirecting to SAML SSO…')}
                      menu={
                        <>
                          <DropdownMenu.Item onSelect={() => toast.info('GitHub OAuth selected')}>Continue with GitHub</DropdownMenu.Item>
                          <DropdownMenu.Item onSelect={() => toast.info('Google Workspace selected')}>Continue with Google</DropdownMenu.Item>
                          <DropdownMenu.Item onSelect={() => toast.info('Passkey prompt opened')}>Sign in with Passkey</DropdownMenu.Item>
                        </>
                      }
                    >
                      Continue with SAML SSO
                    </SplitButton>

                    <Divider />

                    <TextField label="Work email" type="email" placeholder="you@company.com" defaultValue="aisha@acme.dev" required />
                    <PasswordField label="Password" defaultValue="CorrectHorseBattery!" required />

                    <Stack direction="row" justify="between" align="center">
                      <Checkbox label="Remember device for 30 days" defaultChecked size="sm" />
                      <Link href="#reset" variant="standalone" onClick={(e) => { e.preventDefault(); toast.info('Password reset link sent'); }}>
                        Forgot password?
                      </Link>
                    </Stack>

                    <Button type="submit" fullWidth>Continue</Button>
                  </Stack>
                </form>
              </Tabs.Content>

              <Tabs.Content value="signup">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    toast.success('Workspace created!');
                  }}
                >
                  <Stack gap={4}>
                    <Fieldset legend="Create your workspace" description="14-day Pro trial, no credit card required.">
                      <Grid minChildWidth="160px" gap={3} stretch>
                        <TextField label="First name" defaultValue="Aisha" required />
                        <TextField label="Last name" defaultValue="Rahman" required />
                      </Grid>
                      <TextField label="Work email" type="email" placeholder="aisha@company.com" required />
                      <PasswordField
                        label="Create password"
                        placeholder="At least 12 characters"
                        defaultValue="DesignSys#2026"
                        showStrength
                        required
                      />
                    </Fieldset>
                    <Button type="submit" fullWidth>Start free trial</Button>
                  </Stack>
                </form>
              </Tabs.Content>

              <Tabs.Content value="otp">
                <Stack gap={4}>
                  <Stack gap={1}>
                    <Heading level={2} size="xl">Two-factor verification</Heading>
                    <Text size="sm" tone="secondary">Enter the 6-digit code from your authenticator app.</Text>
                  </Stack>
                  <PinInput
                    label="Verification code"
                    length={6}
                    value={otp}
                    onValueChange={setOtp}
                    onComplete={(code) => toast.success(`Verified code ${code}`)}
                  />
                  <Alert tone="info" variant="soft">
                    Lost your device? Use one of your 8 emergency recovery codes.
                  </Alert>
                  <Button fullWidth onClick={() => toast.success('Signed in to Acme Cloud')}>
                    Verify &amp; continue
                  </Button>
                </Stack>
              </Tabs.Content>
            </Tabs>
          </Card>
        </div>
      </div>
    );
  },
};
