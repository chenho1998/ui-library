import * as React from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Editable } from '../src';
import { axeViolations, renderUI } from './utils';

const preview = () => screen.getByRole('button', { name: /^Project name/ });
const field = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Project name' });

describe('Editable', () => {
  it('opens on click with the text selected, saves on Enter, and returns focus to the preview', async () => {
    const user = userEvent.setup();
    const onValue = vi.fn();
    const { container } = renderUI(<Editable label="Project name" defaultValue="Q3 plan" onValueChange={onValue} />);
    expect(preview()).toHaveAccessibleName('Project name Q3 plan');
    expect(preview()).toHaveAccessibleDescription('Edit');
    expect(await axeViolations(container)).toEqual([]);

    await user.click(preview());
    expect(field()).toHaveFocus();
    expect(field()).toHaveValue('Q3 plan');
    expect([field().selectionStart, field().selectionEnd]).toEqual([0, 7]);
    expect(await axeViolations(container)).toEqual([]);

    await user.keyboard('Q4 launch{Enter}');
    expect(onValue).toHaveBeenCalledWith('Q4 launch');
    expect(preview()).toHaveAccessibleName('Project name Q4 launch');
    expect(preview()).toHaveFocus();
  });

  it('cancels on Escape without saving', async () => {
    const user = userEvent.setup();
    const onValue = vi.fn();
    const onCancel = vi.fn();
    renderUI(<Editable label="Project name" defaultValue="Q3 plan" onValueChange={onValue} onCancel={onCancel} />);
    preview().focus();
    await user.keyboard('{Enter}');
    await user.keyboard('Something else{Escape}');
    expect(onValue).not.toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(preview()).toHaveAccessibleName('Project name Q3 plan');
    expect(preview()).toHaveFocus();
  });

  it('saves when focus leaves, without pulling focus back, and skips unchanged saves', async () => {
    const user = userEvent.setup();
    const onValue = vi.fn();
    renderUI(
      <>
        <Editable label="Project name" defaultValue="Q3 plan" onValueChange={onValue} />
        <button type="button">Next</button>
      </>,
    );
    await user.click(preview());
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(onValue).not.toHaveBeenCalled();
    await user.click(preview());
    await user.keyboard('Roadmap');
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(onValue).toHaveBeenCalledWith('Roadmap');
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
  });

  it('cancels on blur when submitOnBlur is false', async () => {
    const user = userEvent.setup();
    const onValue = vi.fn();
    renderUI(
      <>
        <Editable label="Project name" defaultValue="Q3 plan" onValueChange={onValue} submitOnBlur={false} />
        <button type="button">Next</button>
      </>,
    );
    await user.click(preview());
    await user.keyboard('Roadmap');
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(onValue).not.toHaveBeenCalled();
    expect(preview()).toHaveAccessibleName('Project name Q3 plan');
  });

  it('keeps the field open with an error until the text is valid', async () => {
    const user = userEvent.setup();
    const onValue = vi.fn();
    renderUI(<Editable label="Project name" defaultValue="Q3 plan" onValueChange={onValue} validate={(v) => (v.trim() ? undefined : 'A name is required.')} />);
    await user.click(preview());
    await user.keyboard('{Backspace}{Enter}');
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    expect(field()).toHaveAccessibleDescription('A name is required.');
    expect(onValue).not.toHaveBeenCalled();
    await user.keyboard('Roadmap');
    expect(field()).not.toHaveAttribute('aria-invalid');
    await user.keyboard('{Enter}');
    expect(onValue).toHaveBeenCalledWith('Roadmap');
  });

  it('takes new lines with Shift+Enter when multiline, and saves with Enter', async () => {
    const user = userEvent.setup();
    const onValue = vi.fn();
    renderUI(<Editable label="Project name" defaultValue="Line one" onValueChange={onValue} multiline />);
    await user.click(preview());
    expect(field().tagName).toBe('TEXTAREA');
    await user.keyboard('{End}{Shift>}{Enter}{/Shift}Line two{Enter}');
    expect(onValue).toHaveBeenCalledWith('Line one\nLine two');
  });

  it('has Save and Cancel buttons that do not blur-save first', async () => {
    const user = userEvent.setup();
    const onValue = vi.fn();
    renderUI(<Editable label="Project name" defaultValue="Q3 plan" onValueChange={onValue} controls />);
    await user.click(preview());
    await user.keyboard('Roadmap');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onValue).not.toHaveBeenCalled();
    expect(preview()).toHaveFocus();
    await user.click(preview());
    await user.keyboard('Roadmap');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onValue).toHaveBeenCalledWith('Roadmap');
  });

  it('shows a placeholder when empty, can be disabled, and can be opened from outside', async () => {
    const user = userEvent.setup();
    const onEditing = vi.fn();
    const { rerender } = renderUI(<Editable label="Project name" placeholder="Add a name" onEditingChange={onEditing} />);
    expect(preview()).toHaveAccessibleName('Project name Add a name');
    expect(preview()).toHaveAttribute('data-empty');
    await user.click(preview());
    expect(onEditing).toHaveBeenLastCalledWith(true);
    rerender(<Editable label="Project name" disabled />);
    expect(preview()).toBeDisabled();
    rerender(<Editable label="Project name" value="Q3 plan" editing />);
    expect(field()).toHaveValue('Q3 plan');
    expect(field()).toHaveFocus();
  });
});
