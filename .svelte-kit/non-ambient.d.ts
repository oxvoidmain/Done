
// this file is generated — do not edit it


declare module "svelte/elements" {
	export interface HTMLAttributes<T> {
		'data-sveltekit-keepfocus'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-noscroll'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-preload-code'?:
			| true
			| ''
			| 'eager'
			| 'viewport'
			| 'hover'
			| 'tap'
			| 'off'
			| undefined
			| null;
		'data-sveltekit-preload-data'?: true | '' | 'hover' | 'tap' | 'off' | undefined | null;
		'data-sveltekit-reload'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-replacestate'?: true | '' | 'off' | undefined | null;
	}
}

export {};


declare module "$app/types" {
	export interface AppTypes {
		RouteId(): "/" | "/ad-hoc" | "/components" | "/constraint-buster" | "/decisions" | "/goals" | "/projects" | "/sop-vault" | "/tasks" | "/vendor-loop";
		RouteParams(): {
			
		};
		LayoutParams(): {
			"/": Record<string, never>;
			"/ad-hoc": Record<string, never>;
			"/components": Record<string, never>;
			"/constraint-buster": Record<string, never>;
			"/decisions": Record<string, never>;
			"/goals": Record<string, never>;
			"/projects": Record<string, never>;
			"/sop-vault": Record<string, never>;
			"/tasks": Record<string, never>;
			"/vendor-loop": Record<string, never>
		};
		Pathname(): "/" | "/ad-hoc" | "/ad-hoc/" | "/components" | "/components/" | "/constraint-buster" | "/constraint-buster/" | "/decisions" | "/decisions/" | "/goals" | "/goals/" | "/projects" | "/projects/" | "/sop-vault" | "/sop-vault/" | "/tasks" | "/tasks/" | "/vendor-loop" | "/vendor-loop/";
		ResolvedPathname(): `${"" | `/${string}`}${ReturnType<AppTypes['Pathname']>}`;
		Asset(): string & {};
	}
}