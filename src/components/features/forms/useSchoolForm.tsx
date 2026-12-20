import {
  Button,
  SelectInput,
  TextInput,
  useForm,
  useSelect,
  useTextInput,
  useToggle,
} from "@/components";
// import { useOrganizationStore } from "@/app/zustand";
import { a } from "@/fn";
import { Biz, Organization } from "@/types";
import { useCallback, useMemo, useState } from "react";
import { IoTrashOutline } from "react-icons/io5";
import { SchoolForm } from ".";
import { useQuery } from "@tanstack/react-query";
import { organizationQuery } from "@/lib/queries/client.query";

const useOrganizationForm = (payload: {
  organizations?: Organization[];
  biz: Biz;
}) => {
  // const organizations = useOrganizationStore((s) => s.organizations);
  const { data } = useQuery(organizationQuery(payload!.biz.id));
  const S = useSelect({});
  const SL = useSelect({});
  const L = useTextInput({});
  const { Form } = useForm();
  type Props = { S: SelectInput; L: TextInput; SL: SelectInput };
  const props = useMemo<Props>(() => ({ S, L, SL }), [S, L, SL]);

  const [selectedOrganizations, setSelectedOrganizations] = useState<
    Organization[]
  >(payload?.organizations ?? []);

  const Component = useCallback(
    ({ S, L, SL }: Props) => {
      const onSubmit = (description?: string) => {
        const organization = data?.find((s) => s.id === S.value);
        if (!organization) return a("No such organization!");
        setSelectedOrganizations((prev) => {
          const some = prev.some((s) => s.id === organization.id);
          return some
            ? prev.filter((s) => s.id !== organization.id)
            : [
                { ...organization, description: description ?? SL.value },
                ...prev,
              ];
        });
        S.setValue("");
        SL.setValue("");
      };
      return (
        <Form onSubmit={() => onSubmit()}>
          <div className="flex gap-2 items-end">
            <S.Component
              label={{ children: "학교/직장 선택" }}
              {...S.props}
              data={
                data
                  ? data.map((organization) => ({
                      value: organization.id,
                      title: organization.name,
                    }))
                  : []
              }
              onSubmitEditing={SL.showPicker}
            />

            {SL.value === "직접입력" ? (
              <L.Component
                {...L.props}
                label={{ children: "학년/직책" }}
                onReset={() => {
                  SL.setValue("");
                  SL.showPicker();
                }}
                containerClassName="flex-1"
              />
            ) : (
              <SL.Component
                {...SL.props}
                label={{ children: "학년/직책" }}
                data={[
                  "1학년",
                  "2학년",
                  "3학년",
                  "4학년",
                  "5학년",
                  "6학년",
                  "직접입력",
                ].map((title) => ({ title, value: title }))}
                onChange={(e) => {
                  const v = e.target.value;
                  if (v === "직접입력") {
                    return L.focus();
                  }
                  onSubmit(v);
                }}
              />
            )}
            <button className="bg-primary text-white h-10 rounded items-center px-4">
              추가
            </button>
          </div>
          {selectedOrganizations.length > 0 && (
            <ul className="flex-row gap-1 space-y-1">
              {selectedOrganizations.map((organization) => (
                <li key={organization.id}>
                  <Button
                    className="p-1 text-sm w-full items-center dark:bg-zinc-900 rounded hover:bg-zinc-50 dark:hover:bg-zinc-900 hover:text-red-500"
                    onClick={() =>
                      setSelectedOrganizations((prev) =>
                        prev.filter((s) => s.id !== organization.id),
                      )
                    }
                  >
                    <p className="flex-1 text-left">
                      {organization.name} {organization.description}
                    </p>
                    <IoTrashOutline />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Form>
      );
    },
    [Form, selectedOrganizations, data],
  );
  const Modal = useToggle();
  return {
    Component,
    props,
    selectedOrganizations,
    setSelectedOrganizations,
    Modal,
    Form: SchoolForm,
    organizations: data ?? [],
  };
};

export default useOrganizationForm;
