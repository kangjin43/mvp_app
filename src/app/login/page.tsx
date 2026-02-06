import { loginWithEmailAction, logoutAction } from '@/lib/auth/actions';

export default function LoginPage() {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">Login</h1>
      <form action={loginWithEmailAction} className="max-w-md space-y-3 rounded border bg-white p-4">
        <label className="block">
          <span className="mb-1 block text-sm">Email</span>
          <input name="email" type="email" required className="w-full rounded border p-2" />
        </label>
        <button className="rounded bg-blue-600 px-4 py-2 text-white" type="submit">Send magic link</button>
      </form>
      <form action={logoutAction}>
        <button className="rounded border px-4 py-2" type="submit">Logout</button>
      </form>
    </section>
  );
}
