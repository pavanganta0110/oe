import { ChatCompletionTool } from 'openai/resources';

export const AI_TOOLS: ChatCompletionTool[] = [
  // POST TOOLS
  {
    type: "function",
    function: {
      name: "create_post",
      description: "Creates a new announcement or post in the community feed.",
      parameters: {
        type: "object",
        properties: {
          content: { type: "string", description: "The content of the post." },
        },
        required: ["content"],
      },
    }
  },
  {
    type: "function",
    function: {
      name: "delete_post",
      description: "Deletes a post from the community feed.",
      parameters: {
        type: "object",
        properties: {
          postId: { type: "string", description: "The ID of the post to delete." },
        },
        required: ["postId"],
      },
    }
  },
  
  // EVENT TOOLS
  {
    type: "function",
    function: {
      name: "create_event",
      description: "Creates a new event in the church calendar.",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string", description: "Event title" },
          description: { type: "string", description: "Event description" },
          startTime: { type: "string", description: "ISO 8601 start time" },
          endTime: { type: "string", description: "ISO 8601 end time" },
          location: { type: "string", description: "Event location" },
        },
        required: ["title", "startTime", "endTime"],
      },
    }
  },

  // NOTIFICATION TOOLS
  {
    type: "function",
    function: {
      name: "send_notification",
      description: "Sends a notification to a specific user or group.",
      parameters: {
        type: "object",
        properties: {
          message: { type: "string", description: "The notification message" },
          targetUserId: { type: "string", description: "Optional user ID to notify. If omitted, sends globally or to a specific ministry if ministryId is provided." },
          ministryId: { type: "string", description: "Optional ministry ID to notify." },
        },
        required: ["message"],
      },
    }
  },

  // MINISTRY TOOLS
  {
    type: "function",
    function: {
      name: "create_ministry",
      description: "Creates a new ministry group.",
      parameters: {
        type: "object",
        properties: {
          name: { type: "string", description: "Name of the ministry" },
          description: { type: "string", description: "Description of the ministry" },
        },
        required: ["name"],
      },
    }
  },

  // PLAYBOOK & WORKFLOW ORCHESTRATION TOOLS
  {
    type: "function",
    function: {
      name: "draft_volunteer_playbook",
      description: "Drafts a volunteer coordination playbook, identifying engaged members and staging notifications.",
      parameters: {
        type: "object",
        properties: {
          ministryId: { type: "string", description: "The ID of the target ministry (e.g. worship-team)" },
        },
        required: ["ministryId"],
      },
    }
  },
  {
    type: "function",
    function: {
      name: "draft_event_playbook",
      description: "Drafts an event preparation playbook, scheduling a calendar event and alert stages.",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string", description: "Title of the ministry event" },
          description: { type: "string", description: "Description of the event" },
          startTime: { type: "string", description: "ISO 8601 start time" },
          endTime: { type: "string", description: "ISO 8601 end time" },
          location: { type: "string", description: "Event location" },
        },
        required: ["title"],
      },
    }
  },
  {
    type: "function",
    function: {
      name: "draft_followup_playbook",
      description: "Drafts an operational follow-up playbook, scanning memory for gaps and preparing announcements.",
      parameters: {
        type: "object",
        properties: {},
      },
    }
  },
  {
    type: "function",
    function: {
      name: "get_copilot_recommendations",
      description: "Retrieves proactive operational recommendations, such as volunteer matches, follow-ups, disengagement flags, or scheduling gaps.",
      parameters: {
        type: "object",
        properties: {},
      },
    }
  }
];

