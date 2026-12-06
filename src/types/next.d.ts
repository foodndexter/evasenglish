type NextParams<K extends string> = { params: Promise<{ [P in K]: string }> };
