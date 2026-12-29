import Button from "@/components/DexyButton";
import { useDexylect, useForm } from "@/components/input";
import { useBizStore } from "@/stores";
import { useUser } from "@/utils/queries";
import type { UserBiz } from "@evasenglish/contracts";
import { useQuery } from "@tanstack/react-query";
import { useCallback } from "react";

type Props = {
  closeFn: () => void;
};
const BizSelectModal = ({ closeFn }: Props) => {
  const { Form } = useForm();
  const Biz = useDexylect();
  const { data } = useQuery(useUser);
  const onDoneSelect = useCallback(() => {
    if (Biz.message) {
      Biz.focus();
      return alert("사업장을 선택해주세요.");
    }

    closeFn();
  }, [Biz, closeFn]);
  return (
    <Form className="space-y-2" onSubmit={onDoneSelect}>
      {data && (
        <Biz.Dexylect
          {...Biz.payload}
          labelComponent="사업장"
          data={data.biz.map((biz) => ({
            value: JSON.stringify(biz),
            title: biz.name,
          }))}
          placeholder="사업장을 선택해주세요."
          onSubmitEditing={(value) => {
            const biz = JSON.parse(value) as UserBiz;
            useBizStore.getState().setBiz(biz);
            if (confirm(`${biz.name}이 선택되었습니다. 종료하시겠습니까?`)) {
              closeFn();
            }
          }}
        />
      )}
      <div className="flex gap-2">
        <Button
          className="h-10 px-2 border bordered text-gray"
          onClick={closeFn}
        >
          취소
        </Button>
        <Button className="flex-1" primary type="submit">
          선택완료
        </Button>
      </div>
    </Form>
  );
};

export default BizSelectModal;
