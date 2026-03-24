class Node {
    int data;
    Node next;
    Node child;
    Node(int d) { data = d; }
}

public class Solution {
    public static Node flatten(Node head) {
        if (head == null) return null;
        Node curr = head;
        while (curr != null) {
            if (curr.child != null) {
                Node next = curr.next;
                curr.next = flatten(curr.child);
                Node temp = curr.next;
                while (temp.next != null) {
                    temp = temp.next;
                }
                temp.next = next;
                curr.child = null;
            }
            curr = curr.next;
        }
        return head;
    }

    public static void display(Node head) {
        while (head != null) {
            System.out.print(head.data + " -> ");
            head = head.next;
        }
        System.out.println("null");
    }

    public static void main(String[] args) {
        Node head = new Node(1);
        head.next = new Node(2);
        head.next.next = new Node(3);
        head.child = new Node(4);
        head.child.next = new Node(5);
        Node flattened = flatten(head);
        display(flattened);
    }
}
