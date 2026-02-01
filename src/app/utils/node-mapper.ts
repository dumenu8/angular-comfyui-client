
export class NodeMapper {
    static findNodeIdByTitle(workflow: any, title: string): string | undefined {
        for (const nodeId in workflow) {
            if (workflow.hasOwnProperty(nodeId)) {
                const node = workflow[nodeId];
                if (node._meta && node._meta.title === title) {
                    return nodeId;
                }
            }
        }
        return undefined;
    }

    static updateNodeInput(workflow: any, nodeId: string, inputName: string, value: any): boolean {
        if (!workflow[nodeId]) {
            return false;
        }

        const node = workflow[nodeId];
        if (!node.inputs) {
            node.inputs = {};
        }

        node.inputs[inputName] = value;
        return true;
    }

    static generateSeed(): number {
        // Generate a positive integer for seed (up to MAX_SAFE_INTEGER)
        return Math.floor(Math.random() * Number.MAX_SAFE_INTEGER);
    }
}
