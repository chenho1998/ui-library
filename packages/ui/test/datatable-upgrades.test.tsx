import * as React from 'react';
import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DataTable, Table, type DataTableColumn } from '../src';
import { axeViolations, renderUI } from './utils';

interface Person {
  id: string;
  name: string;
  email: string;
  role: string;
}
const people: Person[] = [
  { id: '1', name: 'Aisha Rahman', email: 'aisha@example.com', role: 'Admin' },
  { id: '2', name: 'Wei Chen', email: 'wei@example.com', role: 'Editor' },
  { id: '3', name: 'Ravi Kumar', email: 'ravi@example.com', role: 'Viewer' },
];
const columns: DataTableColumn<Person>[] = [
  { key: 'name', header: 'Name', hideable: false },
  { key: 'email', header: 'Email' },
  { key: 'role', header: 'Role' },
];
const headers = () => screen.getAllByRole('columnheader', { hidden: true }).map((th) => th.textContent);

describe('DataTable column menu', () => {
  it('hides and shows columns, keeps locked ones out of the menu, and searches only what is shown', async () => {
    const user = userEvent.setup();
    const onHidden = vi.fn();
    renderUI(
      <DataTable caption="People" data={people} rowKey={(p) => p.id} columns={columns} columnToggle searchable onHiddenColumnsChange={onHidden} />,
    );
    await user.click(screen.getByRole('button', { name: 'Columns' }));
    const menu = await screen.findByRole('menu');
    expect(within(menu).getAllByRole('menuitemcheckbox').map((item) => item.textContent)).toEqual(['Email', 'Role']);

    await user.click(within(menu).getByRole('menuitemcheckbox', { name: 'Email' }));
    expect(onHidden).toHaveBeenLastCalledWith(['email']);
    expect(headers()).toEqual(['Name', 'Role']);
    // The menu stays open so several columns can be toggled.
    expect(within(menu).getByRole('menuitemcheckbox', { name: 'Email' })).toHaveAttribute('aria-checked', 'false');

    await user.keyboard('{Escape}');
    await user.type(screen.getByRole('searchbox'), 'wei@');
    expect(screen.getByText('No data')).toBeInTheDocument();
  });

  it('never hides the last column on screen', async () => {
    const user = userEvent.setup();
    renderUI(
      <DataTable caption="People" data={people} rowKey={(p) => p.id} columns={columns.map((c) => ({ ...c, hideable: true }))} columnToggle defaultHiddenColumns={['email', 'role']} />,
    );
    await user.click(screen.getByRole('button', { name: 'Columns' }));
    expect(await screen.findByRole('menuitemcheckbox', { name: 'Name' })).toHaveAttribute('aria-disabled', 'true');
    expect(headers()).toEqual(['Name']);
  });
});

describe('Table resizable columns', () => {
  it('resizes with the arrow keys and by dragging, and reports the widths', () => {
    const onWidths = vi.fn();
    const { container } = renderUI(
      <Table caption="People" data={people} rowKey={(p) => p.id} columns={columns} resizableColumns onColumnWidthsChange={onWidths} defaultColumnWidths={{ name: 200, email: 240, role: 120 }} />,
    );
    const handle = screen.getByRole('separator', { name: 'Resize Name column' });
    expect(handle).toHaveAttribute('aria-valuenow', '200');
    expect(container.querySelector('table')).toHaveAttribute('data-layout', 'fixed');

    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(onWidths).toHaveBeenLastCalledWith({ name: 210, email: 240, role: 120 });
    fireEvent.keyDown(handle, { key: 'ArrowLeft', shiftKey: true });
    expect(handle).toHaveAttribute('aria-valuenow', '160');

    fireEvent.pointerDown(handle, { clientX: 100, pointerId: 1 });
    fireEvent.pointerMove(handle, { clientX: 20, pointerId: 1 });
    // Never narrower than minWidth (64 by default).
    expect(handle).toHaveAttribute('aria-valuenow', '80');
    fireEvent.pointerMove(handle, { clientX: -200, pointerId: 1 });
    expect(handle).toHaveAttribute('aria-valuenow', '64');
    fireEvent.pointerUp(handle, { pointerId: 1 });
    fireEvent.pointerMove(handle, { clientX: 400, pointerId: 1 });
    expect(handle).toHaveAttribute('aria-valuenow', '64');
    expect(screen.getByRole('columnheader', { name: /Name/ })).toHaveStyle({ width: '64px' });
  });

  it('starts from the measured layout and skips columns that opt out', () => {
    renderUI(<Table caption="People" data={people} rowKey={(p) => p.id} columns={[...columns.slice(0, 2), { key: 'role', header: 'Role', resizable: false }]} resizableColumns />);
    expect(screen.getAllByRole('separator')).toHaveLength(2);
    fireEvent.keyDown(screen.getByRole('separator', { name: 'Resize Email column' }), { key: 'ArrowRight' });
    // jsdom lays nothing out, so the measured widths are 0 and the resized one is held at its minimum.
    expect(screen.getByRole('separator', { name: 'Resize Email column' })).toHaveAttribute('aria-valuenow', '64');
  });
});

describe('Table pinned first column', () => {
  it('pins the selection column and the first column, offset after it', () => {
    const { container } = renderUI(
      <Table caption="People" data={people} rowKey={(p) => p.id} columns={columns} selection={new Set()} onSelectionChange={() => {}} pinFirstColumn />,
    );
    expect(container.querySelector('.ui-table-wrap')).toHaveAttribute('data-pinned');
    const [select, name, email] = screen.getAllByRole('columnheader');
    expect(select).toHaveAttribute('data-pinned', '');
    expect(select).toHaveStyle({ insetInlineStart: '0px' });
    expect(name).toHaveAttribute('data-pinned', 'edge');
    expect(name).toHaveStyle({ insetInlineStart: '48px' });
    expect(email).not.toHaveAttribute('data-pinned');
    expect(container.querySelectorAll('tbody td[data-pinned="edge"]')).toHaveLength(3);
  });
});

describe('Table expandable rows', () => {
  it('shows and hides a detail row with a labelled button', async () => {
    const { container } = renderUI(
      <Table caption="People" data={people} rowKey={(p) => p.id} rowLabel={(p) => p.name} columns={columns} renderExpanded={(p) => <p>Joined as {p.role}</p>} />,
    );
    const button = screen.getByRole('button', { name: 'Details for Wei Chen' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    const detail = screen.getByText('Joined as Editor').closest('tr')!;
    expect(button).toHaveAttribute('aria-controls', detail.id);
    expect(detail.querySelector('td')).toHaveAttribute('colspan', '4');
    expect(await axeViolations(container)).toEqual([]);
    fireEvent.click(button);
    expect(screen.queryByText('Joined as Editor')).toBeNull();
  });

  it('works controlled', () => {
    const onExpanded = vi.fn();
    renderUI(
      <Table caption="People" data={people} rowKey={(p) => p.id} columns={columns} renderExpanded={(p) => p.email} expanded={new Set(['1'])} onExpandedChange={onExpanded} />,
    );
    expect(screen.getByText('aisha@example.com', { selector: '.ui-table__detail td' })).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: /Details for/ })[2]!);
    expect(onExpanded).toHaveBeenCalledWith(new Set(['1', '3']));
  });
});

describe('Table virtualised rows', () => {
  const many = Array.from({ length: 1000 }, (_, i) => ({ id: String(i), name: `Person ${i}`, email: `p${i}@example.com`, role: 'Viewer' }));

  it('renders only the rows in view, keeps the scroll height, and moves the window on scroll', async () => {
    const { container } = renderUI(<Table caption="Everyone" data={many} rowKey={(p) => p.id} columns={columns} virtualize />);
    const region = screen.getByRole('region', { name: 'Everyone' });
    expect(region).toHaveAttribute('tabindex', '0');
    expect(region).toHaveAttribute('data-sticky');
    expect(screen.getByRole('table')).toHaveAttribute('aria-rowcount', '1001');

    const rows = () => [...container.querySelectorAll('tbody tr[data-row]')];
    expect(rows().length).toBeLessThan(30);
    expect(rows()[0]).toHaveAttribute('aria-rowindex', '2');
    const after = container.querySelector('.ui-table__spacer td') as HTMLElement;
    expect(parseInt(after.style.height, 10)).toBe((1000 - rows().length) * 48);

    fireEvent.scroll(region, { target: { scrollTop: 4800 } });
    expect(rows()[0]).toHaveTextContent('Person 94');
    expect(rows()[0]).toHaveAttribute('aria-rowindex', '96');
    expect(container.querySelectorAll('.ui-table__spacer')).toHaveLength(2);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('still shows rows when the data shrinks below a deep scroll offset', () => {
    const { container, rerender } = renderUI(<Table caption="Everyone" data={many} rowKey={(p) => p.id} columns={columns} virtualize />);
    fireEvent.scroll(screen.getByRole('region', { name: 'Everyone' }), { target: { scrollTop: 47000 } });
    rerender(<Table caption="Everyone" data={many.slice(0, 3)} rowKey={(p) => p.id} columns={columns} virtualize />);
    expect([...container.querySelectorAll('tbody tr[data-row]')].map((tr) => tr.getAttribute('aria-rowindex'))).toEqual(['2', '3', '4']);
    expect(container.querySelector('.ui-table__spacer')).toBeNull();
  });
});
