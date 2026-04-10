import { z } from "zod";
export declare const CreateJiraIssueSchema: z.ZodObject<{
    fields: z.ZodRecord<z.ZodString, z.ZodAny>;
    update: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    historyMetadata: z.ZodOptional<z.ZodObject<{
        type: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodString>;
        descriptionKey: z.ZodOptional<z.ZodString>;
        activityDescription: z.ZodOptional<z.ZodString>;
        activityDescriptionKey: z.ZodOptional<z.ZodString>;
        emailDescription: z.ZodOptional<z.ZodString>;
        emailDescriptionKey: z.ZodOptional<z.ZodString>;
        actor: z.ZodOptional<z.ZodObject<{
            id: z.ZodOptional<z.ZodString>;
            displayName: z.ZodOptional<z.ZodString>;
            type: z.ZodOptional<z.ZodString>;
            avatarUrl: z.ZodOptional<z.ZodString>;
            url: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            type?: string | undefined;
            displayName?: string | undefined;
            id?: string | undefined;
            avatarUrl?: string | undefined;
            url?: string | undefined;
        }, {
            type?: string | undefined;
            displayName?: string | undefined;
            id?: string | undefined;
            avatarUrl?: string | undefined;
            url?: string | undefined;
        }>>;
        generator: z.ZodOptional<z.ZodObject<{
            id: z.ZodOptional<z.ZodString>;
            type: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            type?: string | undefined;
            id?: string | undefined;
        }, {
            type?: string | undefined;
            id?: string | undefined;
        }>>;
        cause: z.ZodOptional<z.ZodObject<{
            id: z.ZodOptional<z.ZodString>;
            type: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            type?: string | undefined;
            id?: string | undefined;
        }, {
            type?: string | undefined;
            id?: string | undefined;
        }>>;
        extraData: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    }, "strip", z.ZodTypeAny, {
        type?: string | undefined;
        description?: string | undefined;
        descriptionKey?: string | undefined;
        activityDescription?: string | undefined;
        activityDescriptionKey?: string | undefined;
        emailDescription?: string | undefined;
        emailDescriptionKey?: string | undefined;
        actor?: {
            type?: string | undefined;
            displayName?: string | undefined;
            id?: string | undefined;
            avatarUrl?: string | undefined;
            url?: string | undefined;
        } | undefined;
        generator?: {
            type?: string | undefined;
            id?: string | undefined;
        } | undefined;
        cause?: {
            type?: string | undefined;
            id?: string | undefined;
        } | undefined;
        extraData?: Record<string, string> | undefined;
    }, {
        type?: string | undefined;
        description?: string | undefined;
        descriptionKey?: string | undefined;
        activityDescription?: string | undefined;
        activityDescriptionKey?: string | undefined;
        emailDescription?: string | undefined;
        emailDescriptionKey?: string | undefined;
        actor?: {
            type?: string | undefined;
            displayName?: string | undefined;
            id?: string | undefined;
            avatarUrl?: string | undefined;
            url?: string | undefined;
        } | undefined;
        generator?: {
            type?: string | undefined;
            id?: string | undefined;
        } | undefined;
        cause?: {
            type?: string | undefined;
            id?: string | undefined;
        } | undefined;
        extraData?: Record<string, string> | undefined;
    }>>;
    properties: z.ZodOptional<z.ZodArray<z.ZodObject<{
        key: z.ZodString;
        value: z.ZodAny;
    }, "strip", z.ZodTypeAny, {
        key: string;
        value?: any;
    }, {
        key: string;
        value?: any;
    }>, "many">>;
    transition: z.ZodOptional<z.ZodObject<{
        id: z.ZodOptional<z.ZodString>;
        name: z.ZodOptional<z.ZodString>;
        to: z.ZodOptional<z.ZodObject<{
            self: z.ZodOptional<z.ZodString>;
            description: z.ZodOptional<z.ZodString>;
            iconUrl: z.ZodOptional<z.ZodString>;
            name: z.ZodOptional<z.ZodString>;
            id: z.ZodOptional<z.ZodString>;
            statusCategory: z.ZodOptional<z.ZodObject<{
                self: z.ZodOptional<z.ZodString>;
                id: z.ZodOptional<z.ZodNumber>;
                key: z.ZodOptional<z.ZodString>;
                colorName: z.ZodOptional<z.ZodString>;
                name: z.ZodOptional<z.ZodString>;
            }, "strip", z.ZodTypeAny, {
                key?: string | undefined;
                self?: string | undefined;
                id?: number | undefined;
                name?: string | undefined;
                colorName?: string | undefined;
            }, {
                key?: string | undefined;
                self?: string | undefined;
                id?: number | undefined;
                name?: string | undefined;
                colorName?: string | undefined;
            }>>;
        }, "strip", z.ZodTypeAny, {
            self?: string | undefined;
            iconUrl?: string | undefined;
            description?: string | undefined;
            id?: string | undefined;
            name?: string | undefined;
            statusCategory?: {
                key?: string | undefined;
                self?: string | undefined;
                id?: number | undefined;
                name?: string | undefined;
                colorName?: string | undefined;
            } | undefined;
        }, {
            self?: string | undefined;
            iconUrl?: string | undefined;
            description?: string | undefined;
            id?: string | undefined;
            name?: string | undefined;
            statusCategory?: {
                key?: string | undefined;
                self?: string | undefined;
                id?: number | undefined;
                name?: string | undefined;
                colorName?: string | undefined;
            } | undefined;
        }>>;
        hasScreen: z.ZodOptional<z.ZodBoolean>;
        isGlobal: z.ZodOptional<z.ZodBoolean>;
        isInitial: z.ZodOptional<z.ZodBoolean>;
        isAvailable: z.ZodOptional<z.ZodBoolean>;
        isConditional: z.ZodOptional<z.ZodBoolean>;
        fields: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
        expand: z.ZodOptional<z.ZodString>;
        looping: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        fields?: Record<string, any> | undefined;
        expand?: string | undefined;
        id?: string | undefined;
        name?: string | undefined;
        to?: {
            self?: string | undefined;
            iconUrl?: string | undefined;
            description?: string | undefined;
            id?: string | undefined;
            name?: string | undefined;
            statusCategory?: {
                key?: string | undefined;
                self?: string | undefined;
                id?: number | undefined;
                name?: string | undefined;
                colorName?: string | undefined;
            } | undefined;
        } | undefined;
        hasScreen?: boolean | undefined;
        isGlobal?: boolean | undefined;
        isInitial?: boolean | undefined;
        isAvailable?: boolean | undefined;
        isConditional?: boolean | undefined;
        looping?: boolean | undefined;
    }, {
        fields?: Record<string, any> | undefined;
        expand?: string | undefined;
        id?: string | undefined;
        name?: string | undefined;
        to?: {
            self?: string | undefined;
            iconUrl?: string | undefined;
            description?: string | undefined;
            id?: string | undefined;
            name?: string | undefined;
            statusCategory?: {
                key?: string | undefined;
                self?: string | undefined;
                id?: number | undefined;
                name?: string | undefined;
                colorName?: string | undefined;
            } | undefined;
        } | undefined;
        hasScreen?: boolean | undefined;
        isGlobal?: boolean | undefined;
        isInitial?: boolean | undefined;
        isAvailable?: boolean | undefined;
        isConditional?: boolean | undefined;
        looping?: boolean | undefined;
    }>>;
}, "strict", z.ZodTypeAny, {
    fields: Record<string, any>;
    properties?: {
        key: string;
        value?: any;
    }[] | undefined;
    update?: Record<string, any> | undefined;
    historyMetadata?: {
        type?: string | undefined;
        description?: string | undefined;
        descriptionKey?: string | undefined;
        activityDescription?: string | undefined;
        activityDescriptionKey?: string | undefined;
        emailDescription?: string | undefined;
        emailDescriptionKey?: string | undefined;
        actor?: {
            type?: string | undefined;
            displayName?: string | undefined;
            id?: string | undefined;
            avatarUrl?: string | undefined;
            url?: string | undefined;
        } | undefined;
        generator?: {
            type?: string | undefined;
            id?: string | undefined;
        } | undefined;
        cause?: {
            type?: string | undefined;
            id?: string | undefined;
        } | undefined;
        extraData?: Record<string, string> | undefined;
    } | undefined;
    transition?: {
        fields?: Record<string, any> | undefined;
        expand?: string | undefined;
        id?: string | undefined;
        name?: string | undefined;
        to?: {
            self?: string | undefined;
            iconUrl?: string | undefined;
            description?: string | undefined;
            id?: string | undefined;
            name?: string | undefined;
            statusCategory?: {
                key?: string | undefined;
                self?: string | undefined;
                id?: number | undefined;
                name?: string | undefined;
                colorName?: string | undefined;
            } | undefined;
        } | undefined;
        hasScreen?: boolean | undefined;
        isGlobal?: boolean | undefined;
        isInitial?: boolean | undefined;
        isAvailable?: boolean | undefined;
        isConditional?: boolean | undefined;
        looping?: boolean | undefined;
    } | undefined;
}, {
    fields: Record<string, any>;
    properties?: {
        key: string;
        value?: any;
    }[] | undefined;
    update?: Record<string, any> | undefined;
    historyMetadata?: {
        type?: string | undefined;
        description?: string | undefined;
        descriptionKey?: string | undefined;
        activityDescription?: string | undefined;
        activityDescriptionKey?: string | undefined;
        emailDescription?: string | undefined;
        emailDescriptionKey?: string | undefined;
        actor?: {
            type?: string | undefined;
            displayName?: string | undefined;
            id?: string | undefined;
            avatarUrl?: string | undefined;
            url?: string | undefined;
        } | undefined;
        generator?: {
            type?: string | undefined;
            id?: string | undefined;
        } | undefined;
        cause?: {
            type?: string | undefined;
            id?: string | undefined;
        } | undefined;
        extraData?: Record<string, string> | undefined;
    } | undefined;
    transition?: {
        fields?: Record<string, any> | undefined;
        expand?: string | undefined;
        id?: string | undefined;
        name?: string | undefined;
        to?: {
            self?: string | undefined;
            iconUrl?: string | undefined;
            description?: string | undefined;
            id?: string | undefined;
            name?: string | undefined;
            statusCategory?: {
                key?: string | undefined;
                self?: string | undefined;
                id?: number | undefined;
                name?: string | undefined;
                colorName?: string | undefined;
            } | undefined;
        } | undefined;
        hasScreen?: boolean | undefined;
        isGlobal?: boolean | undefined;
        isInitial?: boolean | undefined;
        isAvailable?: boolean | undefined;
        isConditional?: boolean | undefined;
        looping?: boolean | undefined;
    } | undefined;
}>;
export type CreateJiraIssueRequest = z.infer<typeof CreateJiraIssueSchema>;
/**
 * Creates a new Jira issue
 * @param params The issue creation parameters
 * @returns The created issue
 */
export declare function createJiraIssue(params: CreateJiraIssueRequest): Promise<{
    success: boolean;
    message: string;
    data: unknown;
}>;
