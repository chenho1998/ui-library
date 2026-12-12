import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Badge, BarList, Blockquote, Button, Card, CheckIcon, CopyButton, Drawer, Grid, Heading, Meter, SegmentedControl,
  Sparkline, Stack, Stat, Table, Text, toast,
} from '@chenho1998/ui';

const meta = {
  title: 'Templates/Pricing & Billing',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  tags: ['!autodocs', 'dev', 'v04'],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

interface Plan {
  id: string;
  name: string;
  tagline: string;
  monthly: number;
  popular?: boolean;
  features: string[];
}

const PLANS: Plan[] = [
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'For side projects and early prototypes.',
    monthly: 0,
    features: ['Up to 3 team seats', '100k edge requests / mo', 'Community Discord support', 'Core OKLCH themes'],
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'For growing product teams shipping daily.',
    monthly: 49,
    popular: true,
    features: ['Up to 25 team seats', '1M edge requests / mo', 'Custom OKLCH brand themes', '90-day audit log & SAML SSO'],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    tagline: 'Dedicated capacity, custom SLAs and compliance.',
    monthly: 199,
    features: ['Unlimited seats & workspaces', 'Custom request volume', 'SOC2 Type II & HIPAA BAA', 'Dedicated solutions engineer'],
  },
];

const INVOICES = [
  { id: 'INV-2026-11', date: '01 Nov 2026', plan: 'Pro (Annual)', amount: 'RM 470.00', status: 'Paid' as const },
  { id: 'INV-2026-10', date: '01 Oct 2026', plan: 'Pro (Monthly)', amount: 'RM 49.00', status: 'Paid' as const },
  { id: 'INV-2026-09', date: '01 Sep 2026', plan: 'Pro (Monthly)', amount: 'RM 49.00', status: 'Paid' as const },
];

export const PricingAndBilling: Story = {
  name: 'Pricing & Billing',
  render: function Render() {
    const [cycle, setCycle] = React.useState<'monthly' | 'annual'>('annual');
    const [currentPlan, setCurrentPlan] = React.useState('pro');
    const [pendingPlan, setPendingPlan] = React.useState<Plan | null>(null);

    return (
      <div style={{ minHeight: '100vh', background: 'var(--ui-color-bg)', padding: '36px 28px 64px' }}>
        <div style={{ maxWidth: 1140, margin: '0 auto' }}>
          <Stack gap={8}>
            {/* Header */}
            <Stack direction="row" justify="between" align="end" gap={4} wrap>
              <Stack gap={2}>
                <Stack direction="row" gap={2} align="center">
                  <Badge tone="accent" variant="solid" size="sm">Billing &amp; Usage</Badge>
                  <Badge tone="success" variant="subtle" size="sm">Active · Pro Plan</Badge>
                </Stack>
                <Heading level={1} size="3xl">Plans, quotas &amp; invoices</Heading>
                <Text tone="secondary" style={{ maxWidth: 620 }}>
                  Monitor real-time workspace consumption, compare plan tiers, or download tax-ready invoices.
                </Text>
              </Stack>

              <SegmentedControl
                aria-label="Billing cycle"
                value={cycle}
                onValueChange={(v) => setCycle(v as 'monthly' | 'annual')}
                items={[
                  { value: 'monthly', label: 'Monthly' },
                  { value: 'annual', label: 'Annual (Save 20%)' },
                ]}
              />
            </Stack>

            {/* Plan Tier Cards */}
            <Grid minChildWidth="280px" gap={4} stretch>
              {PLANS.map((plan) => {
                const price = cycle === 'annual' ? Math.round(plan.monthly * 0.8) : plan.monthly;
                const isCurrent = currentPlan === plan.id;
                return (
                  <Card
                    key={plan.id}
                    variant={plan.popular ? 'elevated' : 'outline'}
                    style={
                      plan.popular
                        ? { border: '1.5px solid var(--ui-color-accent)' }
                        : undefined
                    }
                  >
                    <Card.Header>
                      <Stack direction="row" justify="between" align="center" gap={2}>
                        <Card.Title>{plan.name}</Card.Title>
                        {plan.popular ? <Badge tone="accent" variant="solid" size="sm">Most popular</Badge> : null}
                      </Stack>
                      <Card.Description>{plan.tagline}</Card.Description>
                    </Card.Header>

                    <Stack direction="row" align="baseline" gap={1}>
                      <Text size="3xl" weight="bold">
                        {price === 0 ? 'Free' : `RM ${price}`}
                      </Text>
                      {price > 0 ? <Text size="sm" tone="secondary">/ workspace / mo</Text> : null}
                    </Stack>

                    <Stack gap={2} style={{ marginTop: 4 }}>
                      {plan.features.map((feat) => (
                        <Stack key={feat} direction="row" gap={2} align="center">
                          <span style={{ color: 'var(--ui-color-success-text)', display: 'inline-flex' }}>
                            <CheckIcon size="sm" />
                          </span>
                          <Text size="sm">{feat}</Text>
                        </Stack>
                      ))}
                    </Stack>

                    <Card.Footer>
                      <Button
                        fullWidth
                        variant={isCurrent ? 'outline' : plan.popular ? 'solid' : 'outline'}
                        tone={isCurrent ? 'neutral' : 'accent'}
                        disabled={isCurrent}
                        onClick={() => setPendingPlan(plan)}
                      >
                        {isCurrent ? 'Current plan' : `Switch to ${plan.name}`}
                      </Button>
                    </Card.Footer>
                  </Card>
                );
              })}
            </Grid>

            {/* Quotas (Meter) + Regional Spend (BarList) */}
            <Grid minChildWidth="340px" gap={5} stretch>
              <Card>
                <Card.Header>
                  <Card.Title>Current billing cycle quotas</Card.Title>
                  <Card.Description>Resets on 1 Jan 2027 · Automatic threshold alerts enabled</Card.Description>
                </Card.Header>
                <Stack gap={4}>
                  <Meter label="Team seats" value={18} max={25} low={18} high={23} optimum={10} valueLabel="18 / 25 seats" />
                  <Meter label="Edge function requests" value={84} max={100} low={70} high={90} optimum={30} valueLabel="840k / 1M" />
                  <Meter label="Vector index storage" value={94} max={100} low={70} high={90} optimum={30} valueLabel="9.4 / 10 GB" />
                </Stack>
              </Card>

              <Card>
                <Card.Header>
                  <Stack direction="row" justify="between" align="center" gap={2}>
                    <Stack gap={1}>
                      <Card.Title>Regional compute breakdown</Card.Title>
                      <Card.Description>Edge invocations across active regions (30d)</Card.Description>
                    </Stack>
                    <Sparkline data={[42, 48, 51, 59, 64, 72, 84]} tone="accent" width={88} height={32} />
                  </Stack>
                </Card.Header>
                <BarList
                  tone="accent"
                  items={[
                    { name: 'ap-southeast-1 (Singapore)', value: 412000, valueLabel: '412k req' },
                    { name: 'us-east-1 (N. Virginia)', value: 238000, valueLabel: '238k req' },
                    { name: 'eu-central-1 (Frankfurt)', value: 124000, valueLabel: '124k req' },
                    { name: 'ap-northeast-1 (Tokyo)', value: 66000, valueLabel: '66k req' },
                  ]}
                />
              </Card>
            </Grid>

            {/* Customer Quote + Invoices Table */}
            <Card variant="subtle" padding="sm">
              <Stack direction="row" justify="between" align="center" gap={4} wrap>
                <Blockquote author="Wei Ling Tan, VP Engineering at Globex" style={{ maxWidth: 680 }}>
                  Consolidating onto Acme Pro cut our design-to-production cycle by 40% while keeping every screen WCAG AA compliant out of the box.
                </Blockquote>
                <Stat label="Estimated annual savings" value="RM 11,400" change={24.0} changeLabel="vs legacy stack" />
              </Stack>
            </Card>

            <Stack gap={3}>
              <Heading level={2} size="xl">Invoice history</Heading>
              <Table
                caption="Billing invoices"
                hideCaption
                columns={[
                  {
                    key: 'id',
                    header: 'Invoice',
                    cell: (r) => (
                      <Stack direction="row" gap={2} align="center">
                        <Text size="sm" weight="medium">{r.id}</Text>
                        <CopyButton value={r.id} aria-label={`Copy ${r.id}`} />
                      </Stack>
                    ),
                  },
                  { key: 'date', header: 'Date' },
                  { key: 'plan', header: 'Plan' },
                  { key: 'status', header: 'Status', cell: (r) => <Badge tone="success" size="sm">{r.status}</Badge> },
                  { key: 'amount', header: 'Amount', align: 'end' },
                ]}
                data={INVOICES}
                rowKey={(r) => r.id}
              />
            </Stack>
          </Stack>
        </div>

        {/* Bottom Sheet Plan Switch Confirmation */}
        <Drawer open={pendingPlan !== null} onOpenChange={(o) => !o && setPendingPlan(null)}>
          <Drawer.Content side="bottom" size="sm">
            <Drawer.Title>Switch workspace to {pendingPlan?.name}?</Drawer.Title>
            <Drawer.Description>
              Your new quota limits take effect immediately and billing will be prorated for the remainder of the cycle.
            </Drawer.Description>
            <Drawer.Footer>
              <Button variant="outline" tone="neutral" onClick={() => setPendingPlan(null)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (pendingPlan) {
                    setCurrentPlan(pendingPlan.id);
                    toast.success(`Switched to ${pendingPlan.name} plan`);
                  }
                  setPendingPlan(null);
                }}
              >
                Confirm plan change
              </Button>
            </Drawer.Footer>
          </Drawer.Content>
        </Drawer>
      </div>
    );
  },
};
