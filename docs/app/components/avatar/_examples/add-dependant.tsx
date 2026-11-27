"use client";

import { useState } from "react";
import { Avatar } from "@/registry/ui/avatar";
import { Input } from "@/registry/ui/input";

export function AddDependant() {
  const [name, setName] = useState("");
  return (
    <div className="flex items-end gap-16">
      <Avatar size="md" name={name} decorative />
      <div className="min-w-0 flex-1">
        <Input label="Dependant's full name" name="dependantName" autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
    </div>
  );
}
