import { Button } from "@/components/forms";
import {
  lessonQuery,
  organizationQuery,
  parentQuery,
} from "@/lib/queries/client.query";
import { Biz } from "@/types";
import { useQuery } from "@tanstack/react-query";
import { PropsWithChildren, useId, useMemo } from "react";
import { IoAdd } from "react-icons/io5";
import { useLessonForm, useParentForm, useSchoolForm } from "../../forms";
import { CgSpinner } from "react-icons/cg";

const BizList = ({ user_id, ...biz }: Biz & { user_id: string }) => {
  const lesson = useQuery(lessonQuery(biz.id));
  const organization = useQuery(organizationQuery(biz.id));
  const parent = useQuery(parentQuery(biz.id));

  const L = useLessonForm();
  const O = useSchoolForm();
  const P = useParentForm();

  const sections = useMemo<SectionProps[]>(
    () => [
      {
        data: [],
        handler: L.Modal.handler,
        title: "수업 목록",
        children: L.Modal.toggled && (
          <L.Modal.Modal>
            <L.Modal.ModalBase>
              <L.Form cancelHandler={L.Modal.handler} biz={biz} />
            </L.Modal.ModalBase>
          </L.Modal.Modal>
        ),
        isPending: lesson.isPending,
      },
      {
        data: [],
        handler: O.Modal.handler,
        title: "학교/직장",
        children: O.Modal.toggled && (
          <O.Modal.Modal>
            <O.Modal.ModalBase>
              <O.Form cancelHandler={O.Modal.handler} />
            </O.Modal.ModalBase>
          </O.Modal.Modal>
        ),
        isPending: organization.isPending,
      },
      {
        data: [],
        handler: P.Modal.handler,
        title: "학부모 목록",
        children: P.Modal.toggled && (
          <P.Modal.Modal>
            <P.Modal.ModalBase>
              <P.Form {...P.props} />
            </P.Modal.ModalBase>
          </P.Modal.Modal>
        ),
        isPending: parent.isPending,
      },
    ],
    [L, biz, O, P, lesson, organization, parent],
  );
  return (
    <div className="grid md-mobile:grid-cols-2 gap-2 mt-4">
      {sections.map((section) => (
        <Section {...section} key={section.title} />
      ))}
    </div>
  );
};

export default BizList;

type SectionProps = {
  title: string;
  data: SectionData[];
  handler: () => void;
  isPending: boolean;
} & PropsWithChildren;
type SectionData = { id: string; name: string; value: any };
function Section({ data, handler, title, children, isPending }: SectionProps) {
  const id = useId();
  return (
    <>
      <section className="border rounded border-border p-2 space-y-1">
        <div className="flex">
          <label className="text-xs text-zinc-500 flex-1" htmlFor={id}>
            {title}
          </label>
          <Button onClick={handler} id={id}>
            <IoAdd />
          </Button>
        </div>
        {isPending ? (
          <CgSpinner className="animate-spin text-primary text-2xl mx-auto my-5" />
        ) : (
          <>
            {data.length === 0 ? (
              <Button
                onClick={handler}
                isTouchable
                className="w-full h-auto py-5 text-zinc-500 text-xs"
              >
                이곳을 클릭해 추가하세요.
              </Button>
            ) : (
              <ul className="max-h-50 overflow-y-auto">
                {Array.from({ length: 50 }).map((_, i) => (
                  <li key={i}>{i + 1}. lists here</li>
                ))}
              </ul>
            )}
          </>
        )}
      </section>
      {children}
    </>
  );
}
