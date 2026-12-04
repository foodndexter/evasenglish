import { Button, SelectInput, useToggle } from "@/components/forms";
import { BizUser } from "@/types";
import { useRouter } from "next/navigation";
import { IoAdd, IoBusinessOutline, IoFilterOutline } from "react-icons/io5";

type Props = {
  B: SelectInput;
  user: BizUser;
};
const Head = ({ B, user }: Props) => {
  const router = useRouter();
  const O = useToggle();
  const F = useToggle();
  return (
    <header>
      {user?.biz.length > 0 ? (
        <div className="flex gap-2 items-end">
          <B.Component
            {...B.props}
            data={user.biz.map(({ id, name }) => ({
              title: name,
              value: id,
            }))}
            label={{
              children: (
                <>
                  <IoBusinessOutline /> 사업장
                </>
              ),
            }}
          />
          <div className="flex-1 flex gap-2 justify-end">
            <Button
              isTouchable
              className="size-10 rounded-md"
              onClick={F.handler}
            >
              <IoFilterOutline />
            </Button>
            <Button isTouchable className="size-10 " onClick={O.handler}>
              <IoAdd />
            </Button>
          </div>
        </div>
      ) : (
        <Button
          isTouchable
          className="border px-2 text-xs"
          onClick={() => router.push("/settings/biz/create")}
        >
          등록된 사업장이 없습니다. 사업장 추가하기
        </Button>
      )}
      {O.toggled && (
        <O.Modal>
          <O.ModalBase>Select Add-list Options</O.ModalBase>
        </O.Modal>
      )}
      {F.toggled && (
        <F.Modal>
          <F.ModalBase>Select Filters</F.ModalBase>
        </F.Modal>
      )}
    </header>
  );
};

export default Head;
