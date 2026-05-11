import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import fs from 'node:fs/promises';
import { UserType } from "./types/user.types";

const server = new McpServer({
    name: "My MCP Server",
    description: "A simple MCP server implementation",
    version: "1.0.0",
});

server.registerTool('createUser', 
    {
    title: 'Create User', 
    description: 'Creates a new user with the provided information',
    inputSchema: z.object({ name: z.string(), email: z.string().email(), address: z.string(), phone: z.string() }),
    },

    async (params) => {
        try {
           const id = await createUser(params);

           return {
            content: [{ type: 'text', text: `User created with ID: ${id}` }],
           }
        }catch (error) {
            return {
                content: [{ type: 'text', text: `Error creating user` }],
            }
        }
    }
);

const createUser = async (params: UserType) => {
    const users = await import('./data/users.json', {
        with: { type: 'json' },
    }).then(module => module.default);

    const id = users.length + 1;
    users.push({ id, ...params });

    await fs.writeFile('./src/data/users.json', JSON.stringify(users, null, 2), 'utf-8').then(() => {
        console.log('User data updated successfully');
    })
    .catch((error: any) => {
        console.error('Error updating user data:', error);
    });

    return id;
}

async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
}

main().catch((error) => {
    console.error("Error starting MCP server:", error);
});