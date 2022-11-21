import { useEffect } from "react"
import { SignClientTypes } from "@walletconnect/types"
import { navigate } from "../utils/RootNavigation"
import SignClient from "@walletconnect/sign-client"

export const useEventsManager = (client?: SignClient) => {
  const onSessionProposal = (
    proposal: SignClientTypes.EventArguments["session_proposal"]
  ) => navigate("Proposal", { proposal })

  const onSessionRequest = (
    requestEvent: SignClientTypes.EventArguments["session_request"]
  ) => {
    const { topic, params } = requestEvent
    const { request } = params
    const requestSession = client?.session.get(topic)

    switch (request.method) {
      case "eth_sign":
      case "personal_sign":
        navigate("Request", { requestEvent, requestSession })
    }
  }

  useEffect(() => {
    if (!client) return

    client.on("session_proposal", onSessionProposal)
    client.on("session_request", onSessionRequest)
    client.on("session_ping", (data) => console.log("ping", data))
    client.on("session_event", (data) => console.log("event", data))
    client.on("session_update", (data) => console.log("update", data))
    client.on("session_delete", (data) => console.log("delete", data))
  }, [client])
}

export default useEventsManager
