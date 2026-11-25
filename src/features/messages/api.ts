/** Messages API for the admin's client components: thin wrappers over the Server Actions. */
import { unwrap } from "@/lib/action-result";
import type { ListParams } from "@/lib/types";
import { listMessages, removeMessage, setMessageStatus } from "@/features/messages/actions";
import type { MessageFilters, MessageStatus } from "@/features/messages/types";

export const messagesApi = {
  list: (params: ListParams<MessageFilters>) => unwrap(listMessages(params)),
  setStatus: (id: string, status: MessageStatus) => unwrap(setMessageStatus(id, status)),
  remove: (id: string) => unwrap(removeMessage(id)),
};
