import { z } from "zod";
import { formatSuccessResponse, formatExceptionResponse } from "../common/response_handling.js";
export declare const GetLinkIssueTypesSchema: z.ZodObject<{}, "strip", z.ZodTypeAny, {}, {}>;
export declare function getLinkIssueTypes(): Promise<ReturnType<typeof formatSuccessResponse> | ReturnType<typeof formatExceptionResponse>>;
