import java.util.LinkedList;
import java.util.Queue;

public class MyQueue {
    private Queue<Integer> queue = new LinkedList<>();
    
    public void enqueue(int x) {
        queue.add(x);
    }
    
    public int dequeue() {
        return queue.isEmpty() ? -1 : queue.remove();
    }
    
    public boolean isEmpty() {
        return queue.isEmpty();
    }
    
    public int peek() {
        return queue.isEmpty() ? -1 : queue.peek();
    }
    
    public static void main(String[] args) {
        MyQueue q = new MyQueue();
        q.enqueue(1);
        q.enqueue(2);
        System.out.println(q.dequeue());
        System.out.println(q.dequeue());
    }
}
