public class CircularQueue {
    private int[] queue;
    private int size;
    private int front;
    private int rear;
    private int capacity;
    
    public CircularQueue(int k) {
        capacity = k;
        queue = new int[k];
        size = 0;
        front = 0;
        rear = -1;
    }
    
    public boolean enqueue(int x) {
        if (size == capacity) return false;
        rear = (rear + 1) % capacity;
        queue[rear] = x;
        size++;
        return true;
    }
    
    public int dequeue() {
        if (size == 0) return -1;
        int val = queue[front];
        front = (front + 1) % capacity;
        size--;
        return val;
    }
    
    public static void main(String[] args) {
        CircularQueue cq = new CircularQueue(3);
        System.out.println(cq.enqueue(1));
        System.out.println(cq.enqueue(2));
        System.out.println(cq.enqueue(3));
    }
}
