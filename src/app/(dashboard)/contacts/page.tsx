import { ContactsView } from "@/components/contacts/contacts-view";

export default function ContactsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-zinc-100">
          Contacts
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Recruiters and hiring managers from your application emails
        </p>
      </div>
      <ContactsView />
    </div>
  );
}
