"use client";

import React, { useState } from "react";
import { UserPlus } from "lucide-react";
import type { AgentRecord } from "@/lib/db/queries";

export function AdminAgentsClient({
  initialAgents,
}: {
  initialAgents: AgentRecord[];
}) {
  const [agentsList, setAgentsList] = useState(initialAgents);
  const [name, setName] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [city, setCity] = useState("Lahore");
  const [phone, setPhone] = useState("0316-4467464");
  const [email, setEmail] = useState("info@digiformation.co.uk");
  const [bio, setBio] = useState("");
  const [isDemo, setIsDemo] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch("/api/agents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        roleTitle,
        city,
        phone,
        email,
        bio,
        isDemo,
      }),
    });
    const json = (await res.json()) as { agent?: AgentRecord; error?: string };
    if (res.ok && json.agent) {
      setAgentsList((prev) => [...prev, json.agent!]);
      setName("");
      setRoleTitle("");
      setBio("");
      setStatusMsg(`Added advisor ${json.agent.name}`);
    } else {
      setStatusMsg(json.error || "Could not add advisor");
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="grid gap-3 rounded-3xl border border-[#113222]/15 bg-white p-6 sm:grid-cols-2"
      >
        <h2 className="font-display text-xl font-bold text-[#113222] sm:col-span-2">
          Add Advisor Profile
        </h2>
        {statusMsg && (
          <p className="text-xs font-semibold text-[#113222] sm:col-span-2">
            {statusMsg}
          </p>
        )}
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Advisor Name"
          className="rounded-xl border border-[#113222]/20 px-3 py-2 text-sm"
        />
        <input
          required
          value={roleTitle}
          onChange={(e) => setRoleTitle(e.target.value)}
          placeholder="Role Title"
          className="rounded-xl border border-[#113222]/20 px-3 py-2 text-sm"
        />
        <input
          required
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="City"
          className="rounded-xl border border-[#113222]/20 px-3 py-2 text-sm"
        />
        <input
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone"
          className="rounded-xl border border-[#113222]/20 px-3 py-2 text-sm"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="rounded-xl border border-[#113222]/20 px-3 py-2 text-sm sm:col-span-2"
        />
        <textarea
          required
          minLength={10}
          rows={2}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Advisor focus bio..."
          className="rounded-xl border border-[#113222]/20 px-3 py-2 text-sm sm:col-span-2"
        />
        <label className="flex items-center gap-2 text-xs text-[#4D5C55] sm:col-span-2">
          <input
            type="checkbox"
            checked={isDemo}
            onChange={(e) => setIsDemo(e.target.checked)}
          />
          <span>Demo Profile</span>
        </label>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#113222] px-5 py-2.5 text-xs font-semibold text-[#F7F5EF] sm:col-span-2"
        >
          <UserPlus className="h-4 w-4 text-[#DFC186]" />
          <span>Save Advisor</span>
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2">
        {agentsList.map((a) => (
          <div
            key={a.id}
            className="rounded-3xl border border-[#113222]/12 bg-white p-5"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#85652D]">{a.city}</span>
              <span className="rounded-full bg-[#EFECE3] px-2.5 py-0.5 font-semibold">
                {a.isDemo ? "Demo" : "Active"}
              </span>
            </div>
            <h3 className="mt-2 font-display text-xl font-bold text-[#113222]">
              {a.name}
            </h3>
            <p className="text-xs text-[#4D5C55]">{a.roleTitle}</p>
            <p className="mt-2 text-xs text-[#17211D]/80">{a.bio}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
