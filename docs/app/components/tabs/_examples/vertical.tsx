import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";

export function AccountSettings() {
  return (
    <Tabs defaultValue="profile" orientation="vertical">
      <TabsList aria-label="Settings">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
        <TabsTrigger value="notifications">Notifications</TabsTrigger>
        <TabsTrigger value="language">Language</TabsTrigger>
      </TabsList>
      <TabsContent value="profile">
        <h3 className="m-0 text-feature-bold text-primary">Profile</h3>
        <p className="m-0 mt-8 text-secondary">Your name, phone number and address, as RSSB holds them.</p>
      </TabsContent>
      <TabsContent value="security">
        <h3 className="m-0 text-feature-bold text-primary">Security</h3>
        <p className="m-0 mt-8 text-secondary">Your password and the phones that can sign in.</p>
      </TabsContent>
      <TabsContent value="notifications">
        <h3 className="m-0 text-feature-bold text-primary">Notifications</h3>
        <p className="m-0 mt-8 text-secondary">Which messages we send you by SMS and email.</p>
      </TabsContent>
      <TabsContent value="language">
        <h3 className="m-0 text-feature-bold text-primary">Language</h3>
        <p className="m-0 mt-8 text-secondary">The language of the service and of your letters.</p>
      </TabsContent>
    </Tabs>
  );
}
