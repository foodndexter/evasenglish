"use client";

import { useCallback, useId, useMemo, useState } from "react";
import { SelectInput, useSelect } from "./useSelect";
import { SetFn, TextInput, useTextInput } from "./useTextInput";
import useToggle from "./useToggle";
import useForm from "./useForm";

type Props = {
  Sort: SelectInput;
  Name: TextInput;
  Value: TextInput;
  contacts: Contact[];
  setContacts: SetFn<Contact[]>;
};
function Form({ Name, Sort, Value, contacts, setContacts }: Props) {
  const { Form } = useForm();
  return (
    <Form>
      <p>sort of contact</p>
      <p>value of it</p>
    </Form>
  );
}

type Contact = { name: string; value: string; sort: string };

const useContactForm = (payload: Contact[]) => {
  const Sort = useSelect();
  const Name = useTextInput();
  const Value = useTextInput();
  const [contacts, setContacts] = useState<Contact[]>(payload ?? []);
  const props = useMemo(
    () => ({ Sort, Name, Value, contacts, setContacts }),
    [Sort, Name, Value, contacts],
  );

  const id = useId();
  const Component = useCallback(
    ({ title }: { title?: string }) => {
      return (
        <div className="space-y-1">
          <label className="text-xs text-zinc-500" htmlFor={id}>
            {title ?? "연락처"}
          </label>
          {contacts.length > 0 ? (
            <ul></ul>
          ) : (
            <Modal.Trigger
              button="Click here to add a contact"
              className="py-10 text-zinc-500"
            />
          )}
        </div>
      );
    },
    [contacts],
  );

  const Modal = useToggle();
  return { props, contacts, setContacts, Form, Component, ...Modal };
};

export default useContactForm;
