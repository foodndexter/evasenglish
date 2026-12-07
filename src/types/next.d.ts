type NextParams<K extends string = "biz_id"> = {
  params: Promise<{ [P in K]: string }>;
};
