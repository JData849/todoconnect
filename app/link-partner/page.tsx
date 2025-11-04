import LinkPartnerForm from "@/components/LinkPartnerForm";


export default function LinkPartnerPage() {
  return (
    <main className="space-y-6 p-6">
      <h1 className="text-2xl font-semibold">Link partner</h1>
      <p className="text-sm text-neutral-600">
        Enter your partner’s email to connect accounts.
      </p>
      <LinkPartnerForm />
    </main>
  );
}
