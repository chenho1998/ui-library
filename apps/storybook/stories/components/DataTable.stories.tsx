import type { Meta, StoryObj } from '@storybook/react-vite';
import type * as React from 'react';
import { Avatar, Badge, Button, DataTable, DescriptionList, EmptyState, Stack, toast, type DataTableColumn } from '@chenho1998/ui';
import { DemoFrame } from '../PreviewKit';

interface Member {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Editor' | 'Viewer';
  status: 'Active' | 'Invited' | 'Suspended';
  projects: number;
}

const members: Member[] = [
  { id: '1', name: 'Aisha Rahman', email: 'aisha@acme.test', role: 'Admin', status: 'Active', projects: 12 },
  { id: '2', name: 'Wei Ling Tan', email: 'weiling@acme.test', role: 'Editor', status: 'Active', projects: 8 },
  { id: '3', name: 'Ravi Kumar', email: 'ravi@acme.test', role: 'Editor', status: 'Invited', projects: 3 },
  { id: '4', name: 'Farah Nadia', email: 'farah@acme.test', role: 'Viewer', status: 'Active', projects: 5 },
  { id: '5', name: 'Daniel Lim', email: 'daniel@acme.test', role: 'Admin', status: 'Active', projects: 19 },
  { id: '6', name: 'Siti Nurhaliza', email: 'siti@acme.test', role: 'Viewer', status: 'Suspended', projects: 1 },
  { id: '7', name: 'Marcus Wong', email: 'marcus@acme.test', role: 'Editor', status: 'Active', projects: 14 },
  { id: '8', name: 'Priya Nair', email: 'priya@acme.test', role: 'Viewer', status: 'Active', projects: 6 },
];

const statusTone = { Active: 'success', Invited: 'info', Suspended: 'danger' } as const;

const columns: DataTableColumn<Member>[] = [
  {
    key: 'name',
    header: 'Member',
    sortable: true,
    cell: (r) => (
      <Stack direction="row" gap={2} align="center">
        <Avatar name={r.name} size="xs" />
        <span>{r.name}</span>
      </Stack>
    ),
  },
  { key: 'email', header: 'Email', sortable: true },
  { key: 'role', header: 'Role', sortable: true },
  {
    key: 'status',
    header: 'Status',
    sortable: true,
    cell: (r) => <Badge tone={statusTone[r.status]}>{r.status}</Badge>,
  },
  { key: 'projects', header: 'Projects', sortable: true, align: 'end' },
];

const meta = {
  title: 'Data Display/DataTable',
  component: DataTable<Member>,
  tags: ['new'],
  args: {
    caption: 'Workspace members',
    searchable: true,
    selectable: true,
    pageSize: 5,
    density: 'default',
    loading: false,
    stickyHeader: false,
  },
  argTypes: {
    columns: { control: false, table: { disable: true } },
    data: { control: false, table: { disable: true } },
    rowKey: { control: false, table: { disable: true } },
    density: { control: 'inline-radio', options: ['default', 'compact'] },
    pageSize: { control: { type: 'number', min: 2, max: 10 } },
    searchable: { control: 'boolean' },
    selectable: { control: 'boolean' },
    loading: { control: 'boolean' },
    stickyHeader: { control: 'boolean' },
  },
  parameters: {
    docs: {
      description: {
        component: 'Client-side (or server-backed) sorting, filtering, selection, bulk actions and pagination built on `Table` and `Pagination`.',
      },
    },
  },
} satisfies Meta<typeof DataTable<Member>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { columns, data: members, rowKey: (r: Member) => r.id },
  render: (args) => (
    <DemoFrame
      title="Workspace members"
      description="Search, sort columns, select rows for bulk actions, and paginate client- or server-side."
      badge="Search · Sort · Bulk"
      maxWidth={1040}
      code={`<DataTable
  caption="Workspace members"
  columns={columns}
  data={members}
  rowKey={(r) => r.id}
  searchable
  selectable
  pageSize={5}
/>`}
    >
      <DataTable<Member>
        {...args}
        columns={columns}
        data={members}
        rowKey={(r) => r.id}
        rowLabel={(r) => r.name}
        defaultSort={{ key: 'projects', direction: 'desc' }}
        toolbar={<Button size="sm" onClick={() => toast.info('Invite modal opened')}>Invite member</Button>}
        bulkActions={(selected, clear) => (
          <>
            <Button
              size="sm"
              variant="outline"
              tone="neutral"
              onClick={() => {
                toast.success(`Exported ${selected.size} member(s)`);
                clear();
              }}
            >
              Export CSV
            </Button>
            <Button size="sm" variant="ghost" tone="neutral" onClick={clear}>Clear</Button>
          </>
        )}
        emptyState={<EmptyState title="No matching members" description="Try another search query." />}
      />
    </DemoFrame>
  ),
};

interface Account extends Member {
  team: string;
  location: string;
  joined: string;
  lastActive: string;
}

const teams = ['Platform', 'Payments', 'Growth', 'Design', 'Support'];
const places = ['Kuala Lumpur', 'Singapore', 'Penang', 'Jakarta', 'Bangkok', 'Manila'];
const accounts: Account[] = members.map((m, i) => ({
  ...m,
  team: teams[i % teams.length]!,
  location: places[i % places.length]!,
  joined: `2024-0${(i % 9) + 1}-1${i % 9}`,
  lastActive: `${(i * 7) % 23 + 1} hours ago`,
}));

const wideColumns: DataTableColumn<Account>[] = [
  { ...(columns[0] as DataTableColumn<Account>), hideable: false, minWidth: 160 },
  { key: 'email', header: 'Email', sortable: true, minWidth: 140 },
  { key: 'role', header: 'Role', sortable: true },
  { key: 'status', header: 'Status', cell: (r) => <Badge tone={statusTone[r.status]}>{r.status}</Badge> },
  { key: 'team', header: 'Team', sortable: true },
  { key: 'location', header: 'Location' },
  { key: 'joined', header: 'Joined', sortable: true },
  { key: 'lastActive', header: 'Last active' },
  { key: 'projects', header: 'Projects', sortable: true, align: 'end' },
];

/** Column menu, drag or arrow-key resizing, and a first column that stays put while the table scrolls sideways. */
export const ColumnsAndPinning: Story = {
  name: 'Columns, resizing & pinning',
  args: { columns, data: members, rowKey: (r: Member) => r.id },
  render: () => (
    <DemoFrame
      title="Columns, resizing & pinning"
      description="Hide columns from the Columns menu, drag a header edge (or focus it and press the arrow keys) to resize, and scroll sideways: the member column stays pinned."
      badge="Columns · Resize · Pin"
      maxWidth={760}
      code={`<DataTable
  caption="Workspace members"
  columns={columns}          // { key, header, hideable?, minWidth?, resizable? }
  data={members}
  rowKey={(r) => r.id}
  columnToggle
  defaultHiddenColumns={['location']}
  resizableColumns
  pinFirstColumn
  selectable
/>`}
    >
      <DataTable<Account>
        caption="Workspace members"
        columns={wideColumns}
        data={accounts}
        rowKey={(r) => r.id}
        rowLabel={(r) => r.name}
        searchable
        selectable
        columnToggle
        defaultHiddenColumns={['location']}
        resizableColumns
        pinFirstColumn
      />
    </DemoFrame>
  ),
};

/** A row's details open under it; the button is labelled with the row and reports its state. */
export const ExpandableRows: Story = {
  name: 'Expandable rows',
  args: { columns, data: members, rowKey: (r: Member) => r.id },
  render: () => (
    <DemoFrame
      title="Expandable rows"
      description="Open a row to see its details in place. Each button says which row it opens and whether it is open."
      badge="Expand"
      maxWidth={1040}
      code={`<DataTable
  caption="Workspace members"
  columns={columns}
  data={members}
  rowKey={(r) => r.id}
  rowLabel={(r) => r.name}
  renderExpanded={(r) => <MemberDetails member={r} />}
/>`}
    >
      <DataTable<Account>
        caption="Workspace members"
        columns={wideColumns.filter((c) => ['name', 'role', 'status', 'projects'].includes(c.key))}
        data={accounts}
        rowKey={(r) => r.id}
        rowLabel={(r) => r.name}
        pageSize={5}
        defaultExpanded={new Set(['2'])}
        renderExpanded={(r) => (
          <DescriptionList columns={3}>
            <DescriptionList.Item term="Email">{r.email}</DescriptionList.Item>
            <DescriptionList.Item term="Team">{r.team}</DescriptionList.Item>
            <DescriptionList.Item term="Location">{r.location}</DescriptionList.Item>
            <DescriptionList.Item term="Joined">{r.joined}</DescriptionList.Item>
            <DescriptionList.Item term="Last active">{r.lastActive}</DescriptionList.Item>
          </DescriptionList>
        )}
      />
    </DemoFrame>
  ),
};

const roles: Member['role'][] = ['Admin', 'Editor', 'Viewer'];
const statuses: Member['status'][] = ['Active', 'Active', 'Active', 'Invited', 'Suspended'];
const firstNames = ['Aisha', 'Wei Ling', 'Ravi', 'Farah', 'Daniel', 'Siti', 'Marcus', 'Priya', 'Hafiz', 'Mei'];
const lastNames = ['Rahman', 'Tan', 'Kumar', 'Nadia', 'Lim', 'Abdullah', 'Wong', 'Nair', 'Ismail', 'Chen'];
const everyone: Member[] = Array.from({ length: 10_000 }, (_, i) => {
  const first = firstNames[i % 10]!;
  const last = lastNames[Math.floor(i / 10) % 10]!;
  return {
    id: String(i + 1),
    name: `${first} ${last}`,
    email: `${first.split(' ')[0]!.toLowerCase()}.${i + 1}@acme.test`,
    role: roles[i % 3]!,
    status: statuses[i % 5]!,
    projects: (i * 37) % 40,
  };
});

/** 10,000 rows without pagination: only the rows in view are in the page, so scrolling stays smooth. */
export const Virtualised: Story = {
  name: 'Virtualised (10,000 rows)',
  args: { columns, data: members, rowKey: (r: Member) => r.id },
  render: () => (
    <DemoFrame
      title="Virtualised rows"
      description="10,000 members in one scrolling table. Only the rows in view are rendered; screen readers still hear each row's position out of 10,001."
      badge="Virtualise"
      maxWidth={1040}
      code={`<DataTable
  caption="All members"
  columns={columns}
  data={everyone}            // 10,000 rows, no pageSize
  rowKey={(r) => r.id}
  virtualize                 // scrolls inside --ui-table-max-height
  searchable
/>`}
    >
      <div style={{ '--ui-table-max-height': '420px' } as React.CSSProperties}>
        <DataTable<Member>
          caption="All members"
          columns={columns}
          data={everyone}
          rowKey={(r) => r.id}
          rowLabel={(r) => r.name}
          searchable
          selectable
          virtualize
          density="compact"
        />
      </div>
    </DemoFrame>
  ),
};
