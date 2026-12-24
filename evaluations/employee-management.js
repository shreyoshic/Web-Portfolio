import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  HashRouter,
  Link,
  Route,
  Routes,
} from "react-router-dom";

const h = React.createElement;

function EmployeeManager({ employees, setEmployees }) {
  const [form, setForm] = useState({
    id: "",
    name: "",
    designation: "",
    salary: "",
  });
  const [feedback, setFeedback] = useState("");

  function updateField(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  }

  function addEmployee(event) {
    event.preventDefault();
    setFeedback("");

    const employee = {
      id: form.id.trim(),
      name: form.name.trim(),
      designation: form.designation.trim(),
      salary: Number(form.salary),
    };

    if (!employee.id || !employee.name || !employee.designation) {
      setFeedback("Enter an employee ID, name, and designation.");
      return;
    }
    if (form.salary === "" || !Number.isFinite(employee.salary) || employee.salary < 0) {
      setFeedback("Enter a valid non-negative salary.");
      return;
    }

    const duplicateId = employees.some(
      (record) => record.id.toLowerCase() === employee.id.toLowerCase()
    );
    if (duplicateId) {
      setFeedback("An employee with this ID is already in the table.");
      return;
    }

    setEmployees((currentEmployees) => [employee, ...currentEmployees]);
    setForm({ id: "", name: "", designation: "", salary: "" });
    setFeedback(`Employee ${employee.name} was added.`);
  }

  return h(
    "section",
    { className: "employee-workspace" },
    h("h3", null, "Add an employee"),
    h(
      "form",
      { className: "employee-form", onSubmit: addEmployee },
      h(
        "label",
        { htmlFor: "employee-id" },
        "Employee ID",
        h("input", {
          id: "employee-id",
          name: "id",
          value: form.id,
          onChange: updateField,
          maxLength: 30,
          autoComplete: "off",
          required: true,
        })
      ),
      h(
        "label",
        { htmlFor: "employee-name" },
        "Name",
        h("input", {
          id: "employee-name",
          name: "name",
          value: form.name,
          onChange: updateField,
          maxLength: 80,
          autoComplete: "name",
          required: true,
        })
      ),
      h(
        "label",
        { htmlFor: "employee-designation" },
        "Designation",
        h("input", {
          id: "employee-designation",
          name: "designation",
          value: form.designation,
          onChange: updateField,
          maxLength: 80,
          autoComplete: "organization-title",
          required: true,
        })
      ),
      h(
        "label",
        { htmlFor: "employee-salary" },
        "Salary",
        h("input", {
          id: "employee-salary",
          name: "salary",
          type: "number",
          min: "0",
          step: "any",
          value: form.salary,
          onChange: updateField,
          required: true,
        })
      ),
      h("button", { type: "submit" }, "Add employee")
    ),
    h("p", { className: "feedback", role: "status", "aria-live": "polite" }, feedback),
    h("h3", null, "Employee table"),
    h(
      "div",
      { className: "table-scroll" },
      h(
        "table",
        null,
        h(
          "thead",
          null,
          h(
            "tr",
            null,
            h("th", { scope: "col" }, "Employee ID"),
            h("th", { scope: "col" }, "Name"),
            h("th", { scope: "col" }, "Designation"),
            h("th", { scope: "col" }, "Salary")
          )
        ),
        h(
          "tbody",
          null,
          employees.length
            ? employees.map((employee) => h(
              "tr",
              { key: employee.id },
              h("td", null, employee.id),
              h("td", null, employee.name),
              h("td", null, employee.designation),
              h("td", null, employee.salary.toLocaleString("en-IN", {
                maximumFractionDigits: 2,
              }))
            ))
            : h("tr", null, h("td", { colSpan: 4 }, "No employee records have been added."))
        )
      )
    )
  );
}

function EmployeeInformation() {
  return h(
    "section",
    { className: "employee-about" },
    h("h3", null, "About this evaluation"),
    h("p", null, "This exercise demonstrates controlled form inputs, component state with useState, validation, list rendering, and route navigation with React Router."),
    h(Link, { className: "button-link", to: "/" }, "Return to employee records")
  );
}

function EmployeeApplication() {
  const [employees, setEmployees] = useState([]);

  return h(
    HashRouter,
    null,
    h(
      "div",
      { className: "employee-app" },
      h(
        "nav",
        { className: "employee-route-nav", "aria-label": "Employee application" },
        h(Link, { to: "/" }, "Employee records"),
        h(Link, { to: "/about" }, "About this evaluation")
      ),
      h(
        Routes,
        null,
        h(Route, {
          path: "/",
          element: h(EmployeeManager, { employees, setEmployees }),
        }),
        h(Route, { path: "/about", element: h(EmployeeInformation) })
      )
    )
  );
}

createRoot(document.querySelector("#employee-app")).render(h(EmployeeApplication));
