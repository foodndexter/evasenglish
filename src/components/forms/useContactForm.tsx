"use client";

import { useCallback, useMemo, useState } from "react";
import { SelectInput, useSelect } from "./useSelect";
import { SetFn, TextInput, useTextInput } from "./useTextInput";

type Props = {
  Sort: SelectInput;
  Name: TextInput;
  Value: TextInput;
  contacts: Contact[];
  setContacts: SetFn<Contact[]>;
};
function Form({ Name, Sort, Value, contacts, setContacts }: Props) {
  return (
    <div>
      <p>sort of contact</p>
      <p>value of it</p>
    </div>
  );
}

type Contact = { name: string; value: string; sort: string };

const useContactForm = () => {
  const Sort = useSelect();
  const Name = useTextInput();
  const Value = useTextInput();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const props = useMemo(() => ({ Sort, Name, Value }), [Sort, Name, Value]);

  const Component = useCallback(() => {
    return <>Component needed</>;
  }, [contacts]);
  return { props, contacts, setContacts, Form };
};

export default useContactForm;
