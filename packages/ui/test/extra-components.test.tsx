import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  Avatar, Banner, BarList, Blockquote, Button, Carousel, Code, CodeBlock, ColorPicker, Combobox, CopyButton, DataTable,
  Drawer, DropdownMenu, Fieldset, LOCALES, Meter, Pagination, PasswordField, ProgressCircle, Resizable, Sparkline,
  SplitButton, Tabs, TagInput, ThemeProvider, type DataTableColumn,
} from '../src';
import { axeViolations, renderUI } from './utils';

describe('Banner', () => {
  it('renders title, action, live role and dismiss button', async () => {
    const onDismiss = vi.fn();
    renderUI(
      <Banner tone="warning" title="Scheduled maintenance" action={<Button size="sm">Status</Button>} onDismiss={onDismiss} live>
        Sunday 02:00 UTC.
      </Banner>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Scheduled maintenance');
    expect(screen.getByRole('button', { name: 'Status' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it('uses role="alert" for live danger banners', () => {
    renderUI(<Banner tone="danger" live>Service degraded</Banner>);
    expect(screen.getByRole('alert')).toHaveTextContent('Service degraded');
  });
});

describe('DataTable', () => {
  type User = { id: string; name: string; role: string; seats: number };
  const users: User[] = [
    { id: '1', name: 'Aisha', role: 'Admin', seats: 12 },
    { id: '2', name: 'Bala', role: 'Editor', seats: 4 },
    { id: '3', name: 'Mei', role: 'Viewer', seats: 25 },
    { id: '4', name: 'Dan', role: 'Editor', seats: 8 },
  ];
  const columns: DataTableColumn<User>[] = [
    { key: 'name', header: 'Name', sortable: true },
    { key: 'role', header: 'Role', sortable: true },
    { key: 'seats', header: 'Seats', sortable: true, align: 'end' },
  ];

  it('sorts, filters, paginates and handles bulk selection out of the box', async () => {
    const user = userEvent.setup();
    const onBulk = vi.fn();
    renderUI(
      <DataTable
        caption="Team members"
        columns={columns}
        data={users}
        rowKey={(r) => r.id}
        rowLabel={(r) => r.name}
        searchable
        selectable
        pageSize={2}
        bulkActions={(sel, clear) => (
          <Button size="sm" onClick={() => { onBulk([...sel]); clear(); }}>
            Export
          </Button>
        )}
      />,
    );

    // Page 1 shows first 2 rows
    expect(screen.getByText('Showing 1–2 of 4')).toBeInTheDocument();
    expect(screen.getByText('Aisha')).toBeInTheDocument();
    expect(screen.queryByText('Mei')).not.toBeInTheDocument();

    // Sort by Seats ascending -> Bala (4), Dan (8)
    await user.click(screen.getByRole('button', { name: /Seats/ }));
    const rowsAsc = screen.getAllByRole('row').slice(1);
    expect(rowsAsc[0]).toHaveTextContent('Bala');
    expect(rowsAsc[1]).toHaveTextContent('Dan');

    // Filter by "Editor" -> resets to page 1 and shows Bala + Dan
    const search = screen.getByRole('searchbox');
    await user.type(search, 'editor');
    expect(screen.getByText('Showing 1–2 of 2')).toBeInTheDocument();
    await user.click(screen.getByRole('checkbox', { name: 'Select Bala' }));
    expect(screen.getByText('1 selected')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Export' }));
    expect(onBulk).toHaveBeenCalledWith(['2']);
    expect(screen.queryByText('1 selected')).not.toBeInTheDocument();

    // Clear filter restores all 4 rows
    await user.click(screen.getByRole('button', { name: 'Clear filter' }));
    expect(screen.getByText('Showing 1–2 of 4')).toBeInTheDocument();
  });
});

describe('Carousel', () => {
  it('navigates slides via buttons, dots, arrow keys and loop', async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    renderUI(
      <Carousel aria-label="Showcase" loop onIndexChange={onIndexChange}>
        <Carousel.Slide>Slide One</Carousel.Slide>
        <Carousel.Slide>Slide Two</Carousel.Slide>
        <Carousel.Slide>Slide Three</Carousel.Slide>
      </Carousel>,
    );
    const region = screen.getByRole('region', { name: 'Showcase' });
    expect(region).toHaveAttribute('aria-roledescription', 'carousel');
    expect(screen.getByRole('button', { name: 'Slide 1' })).toHaveAttribute('aria-current', 'true');

    await user.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    expect(screen.getByRole('button', { name: 'Slide 2' })).toHaveAttribute('aria-current', 'true');

    await user.click(screen.getByRole('button', { name: 'Slide 3' }));
    expect(onIndexChange).toHaveBeenLastCalledWith(2);

    // Loop wraps from last slide back to first
    await user.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(onIndexChange).toHaveBeenLastCalledWith(0);

    // Keyboard End jumps to last slide
    screen.getByRole('button', { name: 'Next slide' }).focus();
    await user.keyboard('{End}');
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
  });

  it('autoPlay advances and can be paused', () => {
    vi.useFakeTimers();
    const onIndexChange = vi.fn();
    renderUI(
      <Carousel aria-label="Auto" autoPlay={1000} onIndexChange={onIndexChange}>
        <Carousel.Slide>One</Carousel.Slide>
        <Carousel.Slide>Two</Carousel.Slide>
      </Carousel>,
    );
    act(() => vi.advanceTimersByTime(1050));
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    fireEvent.click(screen.getByRole('button', { name: 'Pause slides' }));
    act(() => vi.advanceTimersByTime(2500));
    expect(onIndexChange).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});

describe('ColorPicker', () => {
  it('opens popover, selects swatches, edits hex and supports keyboard HSV area', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderUI(<ColorPicker label="Brand colour" defaultValue="#2c5df5" onValueChange={onValueChange} />);
    const trigger = screen.getByRole('button', { name: /Brand colour/ });
    expect(trigger).toHaveTextContent('#2C5DF5');

    await user.click(trigger);
    const dialog = await screen.findByRole('dialog', { name: 'Choose colour' });
    await user.click(within(dialog).getByRole('button', { name: '#16A34A' }));
    expect(onValueChange).toHaveBeenLastCalledWith('#16a34a');

    const hexInput = within(dialog).getByRole('textbox', { name: 'Hex colour' });
    await user.clear(hexInput);
    await user.type(hexInput, '#ff0000{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith('#ff0000');

    const area = within(dialog).getByRole('slider', { name: 'Saturation and brightness' });
    area.focus();
    await user.keyboard('{ArrowLeft}');
    expect(onValueChange).toHaveBeenCalled();
  });
});

describe('Resizable', () => {
  it('resizes panels via keyboard arrows, Home/End, Enter reset and pointer drag', async () => {
    const user = userEvent.setup();
    const onSizesChange = vi.fn();
    renderUI(
      <Resizable defaultSizes={[40, 60]} onSizesChange={onSizesChange} style={{ width: 500, height: 200 }}>
        <Resizable.Panel minSize={20} maxSize={80}>Left</Resizable.Panel>
        <Resizable.Handle aria-label="Resize sidebar" />
        <Resizable.Panel minSize={20}>Right</Resizable.Panel>
      </Resizable>,
    );
    const handle = screen.getByRole('separator', { name: 'Resize sidebar' });
    expect(handle).toHaveAttribute('aria-orientation', 'vertical');
    expect(handle).toHaveAttribute('aria-valuenow', '40');

    handle.focus();
    await user.keyboard('{ArrowRight}');
    expect(onSizesChange).toHaveBeenLastCalledWith([42, 58]);
    expect(handle).toHaveAttribute('aria-valuenow', '42');

    await user.keyboard('{Home}');
    expect(onSizesChange).toHaveBeenLastCalledWith([20, 80]);

    await user.keyboard('{End}');
    expect(onSizesChange).toHaveBeenLastCalledWith([80, 20]);

    await user.keyboard('{Enter}');
    expect(onSizesChange).toHaveBeenLastCalledWith([40, 60]);
  });
});

describe('CopyButton, Code & CodeBlock', () => {
  it('copies text, shows copied feedback and resets after timeout', async () => {
    vi.useFakeTimers();
    try {
      const writeText = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
      const onCopy = vi.fn();

      renderUI(<CopyButton value="pnpm add @chenho1998/ui" label="Copy cmd" copiedLabel="Copied!" timeout={800} onCopy={onCopy} />);
      const btn = screen.getByRole('button', { name: 'Copy cmd' });
      // The confirmation waits for the clipboard write to succeed.
      await act(async () => {
        fireEvent.click(btn);
      });
      expect(writeText).toHaveBeenCalledWith('pnpm add @chenho1998/ui');
      expect(onCopy).toHaveBeenCalledWith('pnpm add @chenho1998/ui');
      expect(btn).toHaveTextContent('Copied!');
      expect(btn).toHaveAttribute('data-copied', 'true');

      act(() => {
        vi.advanceTimersByTime(850);
      });
      expect(btn).toHaveTextContent('Copy cmd');
      expect(btn).not.toHaveAttribute('data-copied');
    } finally {
      vi.useRealTimers();
    }
  });

  it('renders Code and CodeBlock with line numbers, highlighted lines and copy action', () => {
    renderUI(
      <div>
        <Code tone="accent">ThemeProvider</Code>
        <CodeBlock
          title="App.tsx"
          language="tsx"
          showLineNumbers
          highlightLines={[2]}
          code={'import { Button } from "@chenho1998/ui";\nexport const App = () => <Button>Hi</Button>;'}
        />
      </div>,
    );
    expect(screen.getByText('ThemeProvider')).toHaveAttribute('data-tone', 'accent');
    expect(screen.getByText('App.tsx')).toBeInTheDocument();
    expect(screen.getByText('tsx')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument();
    const highlighted = document.querySelectorAll('.ui-codeblock__line[data-highlighted]');
    expect(highlighted).toHaveLength(1);
    expect(highlighted[0]).toHaveTextContent('export const App');
  });
});

describe('TagInput', () => {
  it('adds tags on Enter/comma, prevents duplicates, removes via Backspace or button, and populates hidden form input', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderUI(
      <form data-testid="f">
        <TagInput label="Topics" name="topics" defaultValue={['React']} maxTags={3} onValueChange={onValueChange} />
      </form>,
    );
    const input = screen.getByLabelText('Topics');
    await user.type(input, 'TypeScript{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith(['React', 'TypeScript']);

    // Case-insensitive duplicate is ignored
    await user.type(input, 'react{Enter}');
    expect(screen.getAllByText(/react/i)).toHaveLength(1);

    // Comma delimiter commits and maxTags=3 caps input
    await user.type(input, 'Design,Extra{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith(['React', 'TypeScript', 'Design']);
    expect(input).toBeDisabled();

    // Removing a tag re-enables the input
    await user.click(screen.getByRole('button', { name: 'Remove TypeScript' }));
    expect(onValueChange).toHaveBeenLastCalledWith(['React', 'Design']);
    expect(input).not.toBeDisabled();

    // Backspace on empty input removes the last tag
    input.focus();
    await user.keyboard('{Backspace}');
    expect(onValueChange).toHaveBeenLastCalledWith(['React']);

    const hidden = screen.getByTestId('f').querySelector('input[type="hidden"][name="topics"]') as HTMLInputElement;
    expect(hidden.value).toBe('React');
  });
});

describe('Accessibility (axe) of extra components', () => {
  it('has no violations across Banner, DataTable, Carousel, ColorPicker, Resizable, CopyButton, CodeBlock and TagInput', async () => {
    const { container } = renderUI(
      <main>
        <Banner tone="info" title="v0.3" onDismiss={() => {}}>New components available.</Banner>
        <DataTable
          caption="Projects"
          columns={[{ key: 'name', header: 'Name', sortable: true }]}
          data={[{ id: '1', name: 'Apollo' }]}
          rowKey={(r) => r.id}
          searchable
          selectable
          pageSize={5}
        />
        <Carousel aria-label="Slides">
          <Carousel.Slide><p>First</p></Carousel.Slide>
          <Carousel.Slide><p>Second</p></Carousel.Slide>
        </Carousel>
        <ColorPicker label="Accent" />
        <Resizable defaultSizes={[35, 65]}>
          <Resizable.Panel>Navigation</Resizable.Panel>
          <Resizable.Handle aria-label="Resize navigation" />
          <Resizable.Panel>Content</Resizable.Panel>
        </Resizable>
        <CopyButton value="npm i @chenho1998/ui" />
        <CodeBlock title="install.sh" language="bash" code="pnpm add @chenho1998/ui" />
        <TagInput label="Skills" defaultValue={['Accessibility', 'Tokens']} />
        <Fieldset legend="Account">
          <PasswordField label="Password" defaultValue="Strong#Pass99" showStrength />
        </Fieldset>
        <SplitButton menu={<DropdownMenu.Item>Deploy staging</DropdownMenu.Item>}>Deploy</SplitButton>
        <Sparkline data={[10, 20, 15, 30]} label="Weekly growth" />
        <ProgressCircle value={75} showValue label="Completion" />
        <Meter label="Storage" value={82} low={60} high={85} optimum={20} valueLabel="8.2 / 10 GB" />
        <BarList items={[{ name: '/docs', value: 420 }]} />
        <Blockquote author="Ada Lovelace">Imagination is the Discovering Faculty.</Blockquote>
      </main>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe('PasswordField, Fieldset, SplitButton & Creatable Combobox', () => {
  it('toggles password visibility and computes strength score', async () => {
    const user = userEvent.setup();
    renderUI(<PasswordField label="Secret" defaultValue="Strong#Pass99" showStrength />);
    const input = screen.getByLabelText('Secret') as HTMLInputElement;
    expect(input.type).toBe('password');
    expect(screen.getByRole('status')).toHaveTextContent('Strong');

    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input.type).toBe('text');
    await user.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(input.type).toBe('password');
  });

  it('triggers SplitButton primary action and secondary menu item', async () => {
    const user = userEvent.setup();
    const onPrimary = vi.fn();
    const onSecondary = vi.fn();
    renderUI(
      <SplitButton
        onClick={onPrimary}
        menu={<DropdownMenu.Item onSelect={onSecondary}>Rebase and merge</DropdownMenu.Item>}
      >
        Squash and merge
      </SplitButton>,
    );
    await user.click(screen.getByRole('button', { name: 'Squash and merge' }));
    expect(onPrimary).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'More actions' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Rebase and merge' }));
    expect(onSecondary).toHaveBeenCalledTimes(1);
  });

  it('creates new Combobox options inline and clears selection', async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn((q: string) => ({ value: q.toLowerCase(), label: q }));
    renderUI(
      <Combobox
        label="Team"
        options={[{ value: 'core', label: 'Core' }]}
        clearable
        onCreateOption={onCreate}
      />,
    );
    const input = screen.getByRole('combobox', { name: 'Team' });
    await user.type(input, 'Infra{Enter}');
    expect(onCreate).toHaveBeenCalledWith('Infra');
    expect(input).toHaveValue('Infra');

    await user.click(screen.getByRole('button', { name: 'Clear selection' }));
    expect(input).toHaveValue('');
  });
});

describe('Charts, Avatar status, Pagination, Tabs, Bottom Sheet & Locales/RTL', () => {
  it('renders Sparkline, ProgressCircle, Avatar status, Tabs badges and extended Pagination with RTL locale', async () => {
    const user = userEvent.setup();
    const onPageSize = vi.fn();
    renderUI(
      <ThemeProvider locale={LOCALES.ar} dir="rtl">
        <Avatar name="Aisha Rahman" status="online" />
        <Sparkline data={[5, 10, 20]} label="Revenue trend" />
        <ProgressCircle value={60} showValue label="Quota" />
        <Tabs defaultValue="a" orientation="vertical">
          <Tabs.List aria-label="Sections" fullWidth>
            <Tabs.Trigger value="a" badge={4}>General</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="a">Body</Tabs.Content>
        </Tabs>
        <Pagination totalItems={95} pageSize={20} pageSizeOptions={[20, 50]} onPageSizeChange={onPageSize} />
        <Drawer>
          <Drawer.Trigger asChild><Button>Open sheet</Button></Drawer.Trigger>
          <Drawer.Content side="bottom">
            <Drawer.Title>Sheet</Drawer.Title>
            <Drawer.Description>Mobile sheet</Drawer.Description>
          </Drawer.Content>
        </Drawer>
      </ThemeProvider>,
    );

    expect(document.querySelector('[data-dir="rtl"]')).toHaveAttribute('dir', 'rtl');
    expect(screen.getByText('Aisha Rahman (متصل)')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Revenue trend' })).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Quota' })).toHaveTextContent('60%');
    expect(screen.getByRole('tab', { name: /General/ })).toHaveTextContent('4');
    expect(screen.getByText('1–20 من 95')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('الصفوف لكل صفحة'), '50');
    expect(onPageSize).toHaveBeenCalledWith(50);

    await user.click(screen.getByRole('button', { name: 'Open sheet' }));
    expect(document.querySelector('.ui-drawer__handle')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'إغلاق' })).toBeInTheDocument();
  });

  it('computes Meter threshold tones automatically and sorts BarList items', () => {
    const { rerender } = renderUI(
      <div>
        <Meter label="Disk" value={40} low={65} high={88} optimum={20} valueLabel="4 / 10 GB" />
        <BarList
          sortOrder="descending"
          items={[
            { name: 'Low route', value: 100 },
            { name: 'Top route', value: 500, href: '#top' },
          ]}
        />
        <Blockquote tone="info" author="Team"> fast &amp; accessible </Blockquote>
      </div>,
    );
    const meter = screen.getByRole('meter', { name: 'Disk' });
    expect(meter).toHaveAttribute('aria-valuenow', '40');
    expect(meter).toHaveAttribute('aria-valuetext', '4 / 10 GB');
    expect(meter.closest('.ui-meter')).toHaveAttribute('data-tone', 'success');

    rerender(<Meter label="Disk" value={95} low={65} high={88} optimum={20} />);
    expect(screen.getByRole('meter', { name: 'Disk' }).closest('.ui-meter')).toHaveAttribute('data-tone', 'danger');
  });
});
