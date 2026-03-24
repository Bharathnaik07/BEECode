class Node {
    int data;
    Node next;
    Node(int d) { data = d; }
}

public class Solution {
    public static void displayList(Node head) {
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
        displayList(head);
    }
}
