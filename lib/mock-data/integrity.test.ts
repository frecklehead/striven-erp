import { describe, expect, it } from "vitest";

import { clients } from "./clients";
import { employees } from "./employees";
import { invoices } from "./invoices";
import { projects } from "./projects";
import { tasks } from "./tasks";
import { timeEntries } from "./timeEntries";

/** Every collection that exposes an `id` field. */
const collections: Array<[string, Array<{ id: string }>]> = [
  ["clients", clients],
  ["employees", employees],
  ["projects", projects],
  ["tasks", tasks],
  ["invoices", invoices],
  ["timeEntries", timeEntries],
];

describe("mock data", () => {
  it.each(collections)("%s has unique ids", (_name, rows) => {
    const ids = rows.map((row) => row.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("tasks point at existing projects and employees", () => {
    const projectIds = new Set(projects.map((p) => p.id));
    const employeeIds = new Set(employees.map((e) => e.id));

    for (const task of tasks) {
      expect(projectIds.has(task.projectId), `${task.id} projectId`).toBe(true);
      expect(employeeIds.has(task.assigneeId), `${task.id} assigneeId`).toBe(true);
      expect(employeeIds.has(task.assignedById), `${task.id} assignedById`).toBe(true);
    }
  });

  it("projects point at existing clients and managers", () => {
    const clientIds = new Set(clients.map((c) => c.id));
    const employeeIds = new Set(employees.map((e) => e.id));

    for (const project of projects) {
      expect(clientIds.has(project.clientId), `${project.id} clientId`).toBe(true);
      expect(employeeIds.has(project.managerId), `${project.id} managerId`).toBe(true);
      expect(project.progress).toBeGreaterThanOrEqual(0);
      expect(project.progress).toBeLessThanOrEqual(100);
    }
  });

  it("invoices and time entries point at existing clients/projects/employees", () => {
    const clientIds = new Set(clients.map((c) => c.id));
    const projectIds = new Set(projects.map((p) => p.id));
    const employeeIds = new Set(employees.map((e) => e.id));

    for (const invoice of invoices) {
      expect(clientIds.has(invoice.clientId), `${invoice.id} clientId`).toBe(true);
    }
    for (const entry of timeEntries) {
      expect(projectIds.has(entry.projectId), `${entry.id} projectId`).toBe(true);
      expect(employeeIds.has(entry.employeeId), `${entry.id} employeeId`).toBe(true);
    }
  });
});
