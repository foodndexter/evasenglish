import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";

const AuthenticatedLayout = async ({ children }: React.PropsWithChildren) => {
  const queryClient = new QueryClient();

  //! cache user
  //   await queryClient.query({})
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      {children}
    </HydrationBoundary>
  );
};

export default AuthenticatedLayout;
