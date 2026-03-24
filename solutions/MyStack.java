import java.util.Stack;

public class MyStack {
    private Stack<Integer> stack = new Stack<>();
    
    public void push(int x) {
        stack.push(x);
    }
    
    public int pop() {
        return stack.isEmpty() ? -1 : stack.pop();
    }
    
    public boolean isEmpty() {
        return stack.isEmpty();
    }
    
    public int peek() {
        return stack.isEmpty() ? -1 : stack.peek();
    }
    
    public static void main(String[] args) {
        MyStack s = new MyStack();
        s.push(1);
        s.push(2);
        System.out.println(s.pop());
        System.out.println(s.pop());
    }
}
