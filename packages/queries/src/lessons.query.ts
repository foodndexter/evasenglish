import { queryOptions, useQuery } from "@tanstack/react-query"

export const lessonQuery = queryOptions({
    queryKey: 
})
export const useLessonQuery = (queryFn: () => Promise<Lesson[]>) => {
    const query = useQuery(lessonQuery)
}