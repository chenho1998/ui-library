import * as React from 'react';
import { act, renderHook, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button, Checkbox, Form, Select, Switch, TextField, useForm } from '../src';
import { axeViolations, renderUI } from './utils';

interface SignUp {
  email: string;
  plan: string;
  terms: boolean;
}

function SignUpForm({ onSubmit, taken = [] as string[] }: { onSubmit: (v: SignUp) => void | Promise<void>; taken?: string[] }) {
  const form = useForm<SignUp>({
    initialValues: { email: '', plan: '', terms: false },
    validate: {
      email: async (v) => {
        if (!v) return 'Enter your email address';
        if (!/^\S+@\S+\.\S+$/.test(v)) return 'Enter an email address like name@example.com';
        await Promise.resolve();
        return taken.includes(v) ? 'That email already has an account' : undefined;
      },
      plan: (v) => (v ? undefined : 'Choose a plan'),
      terms: (v) => (v ? undefined : 'Accept the terms to continue'),
    },
  });
  return (
    <Form form={form} onSubmit={onSubmit} aria-label="Sign up">
      <TextField label="Email" {...form.getInputProps('email')} />
      <Select label="Plan" placeholder="Choose" {...form.getInputProps('plan', { type: 'value' })}>
        <Select.Item value="free">Free</Select.Item>
        <Select.Item value="pro">Pro</Select.Item>
      </Select>
      <Checkbox label="I accept the terms" {...form.getInputProps('terms', { type: 'checkbox' })} />
      <Button type="submit">Create account</Button>
      <output data-testid="state">{form.isSubmitting ? 'submitting' : 'idle'} {form.isDirty ? 'dirty' : 'clean'}</output>
    </Form>
  );
}

describe('Form and useForm', () => {
  it('blocks an invalid submit, shows every error and moves focus to the first invalid field', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    renderUI(<SignUpForm onSubmit={onSubmit} />);
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(onSubmit).not.toHaveBeenCalled();
    const email = screen.getByRole('textbox', { name: 'Email' });
    await waitFor(() => expect(email).toHaveFocus());
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(email).toHaveAccessibleDescription(/Enter your email address/);
    expect(screen.getByText('Choose a plan')).toBeInTheDocument();
    const terms = screen.getByRole('checkbox', { name: 'I accept the terms' });
    expect(terms).toHaveAttribute('aria-invalid', 'true');
    expect(terms).toHaveAccessibleDescription(/Accept the terms to continue/);
  });

  it('checks a field when the user leaves it and clears the error as soon as it is fixed', async () => {
    const user = userEvent.setup();
    renderUI(<SignUpForm onSubmit={vi.fn()} />);
    const email = screen.getByRole('textbox', { name: 'Email' });
    await user.type(email, 'aisha');
    expect(email).not.toHaveAttribute('aria-invalid');
    await user.tab();
    expect(await screen.findByText('Enter an email address like name@example.com')).toBeInTheDocument();
    await user.type(email, '@example.com');
    await waitFor(() => expect(email).not.toHaveAttribute('aria-invalid'));
    expect(screen.getByTestId('state')).toHaveTextContent('dirty');
  });

  it('runs async rules and submits the values once everything is valid', async () => {
    const user = userEvent.setup();
    let finish!: () => void;
    const onSubmit = vi.fn(() => new Promise<void>((resolve) => { finish = resolve; }));
    renderUI(<SignUpForm onSubmit={onSubmit} taken={['taken@example.com']} />);
    const email = screen.getByRole('textbox', { name: 'Email' });
    await user.type(email, 'taken@example.com');
    await user.tab();
    expect(await screen.findByText('That email already has an account')).toBeInTheDocument();

    await user.clear(email);
    await user.type(email, 'aisha@example.com');
    await user.click(screen.getByRole('combobox', { name: 'Plan' }));
    await user.click(await screen.findByRole('option', { name: 'Pro' }));
    await user.click(screen.getByRole('checkbox', { name: 'I accept the terms' }));
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ email: 'aisha@example.com', plan: 'pro', terms: true }));
    const form = screen.getByRole('form', { name: 'Sign up' });
    expect(form).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByTestId('state')).toHaveTextContent('submitting');
    await act(async () => finish());
    expect(form).not.toHaveAttribute('aria-busy');
  });

  it('accepts one whole-form validate function, server errors and reset', async () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues: { password: '', confirm: '' },
        validate: (v) => ({ confirm: v.password !== v.confirm ? 'Passwords do not match' : undefined }),
        validateOn: 'change',
      }),
    );
    act(() => result.current.setValue('password', 'abc'));
    // Only the changed field is checked: confirm isn't flagged before the user reaches it.
    await act(async () => {});
    expect(result.current.errors.confirm).toBeUndefined();
    act(() => result.current.setValue('confirm', 'abd'));
    await waitFor(() => expect(result.current.errors.confirm).toBe('Passwords do not match'));
    // Fixing the other field clears the cross-field error.
    act(() => result.current.setValue('password', 'abd'));
    await waitFor(() => expect(result.current.errors.confirm).toBeUndefined());
    await act(async () => {
      expect(await result.current.validate()).toBe(true);
    });

    act(() => result.current.setError('password', 'Too common'));
    expect(result.current.errors.password).toBe('Too common');
    act(() => result.current.reset());
    expect(result.current.values).toEqual({ password: '', confirm: '' });
    expect(result.current.errors).toEqual({});
    expect(result.current.isDirty).toBe(false);
  });

  it('ignores a slow async result that a newer check has replaced', async () => {
    const resolvers: Array<(m: string | undefined) => void> = [];
    const { result } = renderHook(() =>
      useForm({
        initialValues: { name: '' },
        validate: { name: () => new Promise<string | undefined>((r) => resolvers.push(r)) },
        validateOn: 'change',
      }),
    );
    act(() => result.current.setValue('name', 'a'));
    act(() => result.current.setValue('name', 'ab'));
    await act(async () => resolvers[1]!(undefined));
    await act(async () => resolvers[0]!('Stale error'));
    expect(result.current.errors.name).toBeUndefined();
  });

  it('shows errors on Checkbox and Switch, linked for assistive tech, with no axe violations', async () => {
    const { container } = renderUI(
      <form aria-label="Prefs">
        <Checkbox label="Terms" error="Required" />
        <Switch label="Alerts" description="Daily" error="Turn this on to continue" />
      </form>,
    );
    expect(screen.getByRole('checkbox', { name: 'Terms' })).toHaveAccessibleDescription('Required');
    const sw = screen.getByRole('switch', { name: 'Alerts' });
    expect(sw).toHaveAttribute('aria-invalid', 'true');
    expect(sw).toHaveAccessibleDescription('Daily Turn this on to continue');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('has no axe violations with errors showing', async () => {
    const user = userEvent.setup();
    const { container } = renderUI(<SignUpForm onSubmit={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    await screen.findByText('Choose a plan');
    expect(await axeViolations(container)).toEqual([]);
  });
});
