"use client";

import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { SelectInput, useSelect } from "./useSelect";
import { SetFn, TextInput, useTextInput } from "./useTextInput";
import useToggle from "./useToggle";
import useForm from "./useForm";
import {
  BizContactSort,
  bizContactSorts,
  getKorSort,
  BizContactPayload,
} from "@/types";
import Button from "./Button";
import { a } from "@/fn";
import { mobileValidator } from "@/validators";
import { IoAdd } from "react-icons/io5";

type Props = {
  Sort: SelectInput;
  Name: TextInput;
  Value: TextInput;
  contacts: BizContactPayload[];
  setContacts: SetFn<BizContactPayload[]>;
  onDone: () => void;
};
function Form({ Sort, Value, contacts, setContacts, onDone }: Props) {
  const { Form } = useForm();
  const onSubmit = useCallback(() => {
    if (Sort.message) return a("연락처 종류를 선택해주세요.", Sort.showPicker);
    if (Value.message) return a("값을 확인해주세요.", Value.focus);
    if (Sort.value === "MOBILE") {
      const message = mobileValidator(Value.value);
      if (message) {
        return a(message, Value.focus);
      }
    }

    const found = contacts.some(
      (con) => con.sort === Sort.value && con.value === Value.value,
    );
    setContacts((prev) =>
      found
        ? prev.filter(
            (con) =>
              con.sort !== (Sort.value as BizContactSort) &&
              con.value !== Value.value,
          )
        : [
            ...prev,
            {
              name: "",
              sort: Sort.value as BizContactSort,
              value: Value.value,
            },
          ],
    );
    Sort.setValue("");
    Value.setValue("");
  }, [Sort, Value, contacts, setContacts]);
  return (
    <Form onSubmit={onSubmit}>
      <div className="flex gap-2 items-end">
        <Sort.Component
          {...Sort.props}
          label={{ children: "분류" }}
          data={bizContactSorts.map((value) => ({
            value,
            title: getKorSort(value),
          }))}
          onSubmitEditing={(value) => {
            console.log(value);
            if (value === "MOBILE") Value.setValue("010");
            Value.focus();
          }}
        />
        {Sort.value.length > 0 && (
          <>
            <Value.Component
              {...Value.props}
              label={{ children: getKorSort(Sort.value as BizContactSort) }}
              messageShown={false}
              containerClassName="flex-1"
            />
            <Button isPrimary className="px-2">
              추가
            </Button>
          </>
        )}
      </div>
      <ul className="flex flex-wrap gap-1 max-h-30 overflow-y-auto">
        {contacts.map((contact, index) => (
          <li key={index}>
            <Button
              isTouchable
              isItem
              onClick={() =>
                setContacts((prev) => prev.filter((_, i) => i !== index))
              }
            >
              {getKorSort(contact.sort as BizContactSort)} {contact.value}
            </Button>
          </li>
        ))}
      </ul>
      <Button
        type="button"
        isTouchable={contacts.length === 0}
        isPrimary={contacts.length > 0}
        onClick={onDone}
      >
        {contacts.length === 0 ? "취소" : "확인"}
      </Button>
    </Form>
  );
}

const useContactForm = (payload?: BizContactPayload[]) => {
  const Sort = useSelect();
  const Name = useTextInput();
  const Value = useTextInput();
  const [contacts, setContacts] = useState<BizContactPayload[]>(payload ?? []);
  useEffect(() => {
    const fn = () => setContacts(payload ?? []);
    fn();
    return () => {
      fn();
    };
  }, [payload]);

  const Modal = useToggle();

  const props = useMemo(
    () => ({ Sort, Name, Value, contacts, setContacts, onDone: Modal.handler }),
    [Sort, Name, Value, contacts, Modal],
  );

  const id = useId();
  const Component = useCallback(
    ({ title = "연락처" }: { title?: string }) => {
      return (
        <div className="space-y-1">
          <label className="text-xs text-zinc-500" htmlFor={id}>
            {title}
          </label>
          {contacts.length > 0 ? (
            <ul className="flex flex-wrap gap-1">
              {contacts.map((contact, i) => (
                <li key={i}>
                  <Button
                    isTouchable
                    isItem
                    onClick={() =>
                      setContacts((prev) =>
                        prev.filter((_, index) => index !== i),
                      )
                    }
                  >
                    {getKorSort(contact.sort)} {contact.value}
                  </Button>
                </li>
              ))}
              <li>
                <Button
                  isTouchable
                  onClick={Modal.handler}
                  className="text-xs h-auto p-1"
                >
                  <IoAdd />
                </Button>
              </li>
            </ul>
          ) : (
            <Modal.Trigger
              button="Click here to add a contact"
              className="py-10 text-zinc-500"
            />
          )}
        </div>
      );
    },
    [contacts, Modal, id],
  );

  return { props, contacts, setContacts, Form, Component, ...Modal };
};

export default useContactForm;
