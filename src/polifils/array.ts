declare global {
	interface ArrayConstructor {
		range(max: number): number[];
		range(min: number, max: number): number[];
	}

	interface Array<T> {}
}

Array.range = (min, max?) => {
	if (!max) {
		max = min;
		min = 0;
	}

	const length = max - min + 1;

	return Array.from({ length }, (_, k) => min + k);
};

export {};
