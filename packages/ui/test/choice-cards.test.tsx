import * as React from 'react';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CheckboxCard, CheckboxCardGroup, RadioCardGroup, ThemeProvider } from '../src';
import { axeViolations, renderUI } from './utils';

describe('CheckboxCard', () => {
  it('toggles from anywhere on the card and is named by its title alone', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = renderUI(
      <CheckboxCard label="Daily backups" meta="+$4/mo" description="Kept for 30 days." icon={<svg />} onCheckedChange={onChange}>
        Restore from any day.
      </CheckboxCard>,
    );
    const box = screen.getByRole('checkbox', { name: 'Daily backups' });
    expect(box).toHaveAccessibleDescription('+$4/mo Kept for 30 days.');
    await user.click(screen.getByText('Restore from any day.'));
    expect(box).toHaveAttribute('aria-checked', 'true');
    expect(onChange).toHaveBeenLastCalledWith(true);
    await user.click(screen.getByText('Kept for 30 days.'));
    expect(box).toHaveAttribute('aria-checked', 'false');
    expect(container.querySelector('.ui-choice-card__icon')).toHaveAttribute('aria-hidden', 'true');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('moves or hides its checkbox with indicator', () => {
    const { container } = renderUI(
      <>
        <CheckboxCard label="End" indicator="end" />
        <CheckboxCard label="None" indicator="none" />
      </>,
    );
    expect([...container.querySelectorAll('.ui-choice-card')].map((c) => c.getAttribute('data-indicator'))).toEqual(['end', 'none']);
    expect(screen.getByRole('checkbox', { name: 'None' })).toBeInTheDocument();
  });
});

describe('CheckboxCardGroup', () => {
  const addons = (props: Partial<React.ComponentProps<typeof CheckboxCardGroup>> = {}) => (
    <form aria-label="Add-ons">
      <CheckboxCardGroup label="Add-ons" hint="Pick any." name="addons" defaultValue={['backups']} {...props}>
        <CheckboxCardGroup.Item value="backups" label="Backups" />
        <CheckboxCardGroup.Item value="sso" label="Single sign-on" />
        <CheckboxCardGroup.Item value="audit" label="Audit log" />
      </CheckboxCardGroup>
    </form>
  );

  it('keeps a list of checked values and submits them', async () => {
    const user = userEvent.setup();
    const onValue = vi.fn();
    const { container } = renderUI(addons({ onValueChange: onValue }));
    const group = screen.getByRole('group', { name: 'Add-ons' });
    expect(group).toHaveAccessibleDescription('Pick any.');
    await user.click(screen.getByText('Audit log'));
    expect(onValue).toHaveBeenLastCalledWith(['backups', 'audit']);
    await user.click(screen.getByRole('checkbox', { name: 'Backups' }));
    expect(onValue).toHaveBeenLastCalledWith(['audit']);
    expect(new FormData(container.querySelector('form')!).getAll('addons')).toEqual(['audit']);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('disables and marks every card invalid from the group', () => {
    renderUI(addons({ disabled: true, error: 'Choose at least one.' }));
    for (const box of screen.getAllByRole('checkbox')) {
      expect(box).toBeDisabled();
      expect(box).toHaveAttribute('aria-invalid', 'true');
    }
    expect(screen.getByRole('group', { name: 'Add-ons' })).toHaveAccessibleDescription('Pick any. Choose at least one.');
  });

  it('works controlled and lays cards out in fixed columns', async () => {
    const user = userEvent.setup();
    const onValue = vi.fn();
    renderUI(addons({ value: ['sso'], onValueChange: onValue, columns: 3 }));
    await user.click(screen.getByText('Backups'));
    expect(onValue).toHaveBeenLastCalledWith(['sso', 'backups']);
    expect(screen.getByRole('checkbox', { name: 'Backups' })).toHaveAttribute('aria-checked', 'false');
    const items = screen.getByRole('group', { name: 'Add-ons' });
    expect(items).toHaveAttribute('data-columns');
    expect(items.style.getPropertyValue('--_columns')).toBe('3');
  });
});

describe('RadioCardGroup', () => {
  const plans = (dir?: 'rtl') => (
    <ThemeProvider dir={dir}>
      <RadioCardGroup label="Plan" defaultValue="team" columns={3} required>
        <RadioCardGroup.Item value="free" label="Free" meta="$0" description="For trying things out." />
        <RadioCardGroup.Item value="team" label="Team" meta="$12/mo" description="For small teams." />
        <RadioCardGroup.Item value="business" label="Business" meta="$40/mo" description="SSO and audit logs." disabled />
      </RadioCardGroup>
    </ThemeProvider>
  );

  it('selects a card on click and names each by its title', async () => {
    const user = userEvent.setup();
    const { container } = renderUI(plans());
    const group = screen.getByRole('radiogroup', { name: 'Plan' });
    expect(group).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Team' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'Free' })).toHaveAccessibleDescription('$0 For trying things out.');
    await user.click(screen.getByText('For trying things out.'));
    expect(screen.getByRole('radio', { name: 'Free' })).toHaveAttribute('aria-checked', 'true');
    await user.click(screen.getByText('SSO and audit logs.'));
    expect(screen.getByRole('radio', { name: 'Business' })).toHaveAttribute('aria-checked', 'false');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('moves with the arrow keys, reversed in right-to-left text', async () => {
    const user = userEvent.setup();
    renderUI(plans('rtl'));
    screen.getByRole('radio', { name: 'Team' }).focus();
    // Radix checks the card that focus lands on while an arrow key is down, so hold it as a real key press does.
    await user.keyboard('{ArrowLeft>}');
    // Business is disabled, so focus wraps past it to Free.
    await waitFor(() => expect(screen.getByRole('radio', { name: 'Free' })).toHaveFocus());
    expect(screen.getByRole('radio', { name: 'Free' })).toHaveAttribute('aria-checked', 'true');
    await user.keyboard('{/ArrowLeft}{ArrowRight>}');
    await waitFor(() => expect(screen.getByRole('radio', { name: 'Team' })).toHaveFocus());
    expect(screen.getByRole('radio', { name: 'Team' })).toHaveAttribute('aria-checked', 'true');
    await user.keyboard('{/ArrowRight}');
  });
});
